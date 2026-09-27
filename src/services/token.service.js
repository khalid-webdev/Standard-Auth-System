import env from "../config/env.js";
import { generateAccessToken } from "../utils/jwt.js"
import { generateFamilyId, generateRefreshToken, hashRefreshToken } from "../utils/refreshToken.js";
import RefreshModel from "../models/RefreshModel.js";
import ApiError from "../utils/ApiError.js";
import mongoose from "mongoose";

//* ----------------------------- reuse functions ---------------------------- */

const findSavedRefreshToken = async (refreshToken) => {
  if (!refreshToken) {
    throw new ApiError(400, "refresh token is required!");
  }
  const hashToken = hashRefreshToken(refreshToken);

  const savedToken = await RefreshModel.findOne({ hashToken });
  if (!savedToken) {
    throw new ApiError(400, "Invalid refresh token");
  }

  return savedToken;


}



/* -------------------------- create refresh token -------------------------- */

const createBothTokens = async (userId, familyId = generateFamilyId(), session = null) => {

  const accessToken = generateAccessToken(userId);

  const refreshToken = generateRefreshToken();

  const hashedToken = hashRefreshToken(refreshToken);

  const expiresAt = new Date(Date.now() + env.refreshTokenExpiresDays * 24 * 60 * 60 * 1000);


  const newRefresh = {
    user: userId,
    familyId: familyId,
    hashToken: hashedToken,
    expiresAt,
  };

  if (session) {
    await RefreshModel.create([newRefresh], { session });
  } else {
    await RefreshModel.create(newRefresh);
  }

  return {
    accessToken,
    refreshToken,
    hashedRefreshToken: hashedToken,
    familyId
  };
}

/* ------------------------- //rotate refresh token ------------------------- */
const rotateRefreshToken = async (refreshToken) => {
  if (!refreshToken) {
    throw new ApiError(401, "Refresh token is required!");
  }

  const hashToken = await hashRefreshToken(refreshToken);

  const session = await mongoose.startSession();

  let result;
  let reuseDetected = false;
  try {
 await session.withTransaction(async () => {

      const storedRefresh = await RefreshModel.findOne({ hashToken }).session(session);

      if (!storedRefresh) {
        throw new ApiError(401, "Invalid refresh token!");
      }

      if (storedRefresh.expiresAt <= new Date()) {
        throw new ApiError(401, "Refresh token has expired!");
      }

   if (storedRefresh.revokeAt) {
     await revokeTokenFamily(storedRefresh.familyId, session);
        reuseDetected = true;
        return;
        // throw new ApiError(401, "Refresh token reuse detected");
      }

      const { accessToken, refreshToken: newRefreshToken, hashedRefreshToken: newHashRefreshToken } = await createBothTokens(storedRefresh.user, storedRefresh.familyId, session);

      const updateResult = await RefreshModel.updateOne({
        _id: storedRefresh._id,
        revokeAt: null
      }, {
        $set: {
          revokeAt: new Date(),
          replacedByHashToken: newHashRefreshToken
        }
      }, { session });

      //if two user sending request same time
      //if another request already  // consume this token

      if (updateResult.modifiedCount !== 1) {
        throw new ApiError(401, "Refresh token is no longer valid");
      }

      result= {
        accessToken,
        refreshToken: newRefreshToken
   }
 });

    /* ------------------------- after with transaction ------------------------- */

    if (reuseDetected) {
      throw new ApiError(401, "Refresh token reuse detected!");
    }
    return result;


  } finally {
    await session.endSession();
  }
};

/* -------------------- //for logout revoke refresh token ------------------- */
const revokeRefreshToken = async (refreshToken) => {
  const savedToken = await findSavedRefreshToken(refreshToken);

  if (!savedToken.revokeAt) {
    savedToken.revokeAt = new Date();
    await savedToken.save();
  }
  return savedToken;
};


/* --------------------- //for only to revoke family id --------------------- */

const revokeTokenFamily = async (familyId,session=null) => {
  await RefreshModel.updateMany({
    familyId: familyId,
    revokeAt: null
  }, {
    $set: {
      revokeAt: new Date()
    }
  }, session ? { session } : undefined
  );
}

/* --------------------------- logout all service --------------------------- */

const revokeAllUserRefreshToken = async (userId,session=null) => {
  const result = await RefreshModel.updateMany({
    user: userId,
    revokeAt: null
  }, {
    $set: { revokeAt: new Date() }
  }, session ? { session } : undefined);

  return result;
}




export {
  createBothTokens,
  rotateRefreshToken,
  revokeRefreshToken,
  revokeTokenFamily,
  revokeAllUserRefreshToken
}
