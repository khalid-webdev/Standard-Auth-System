import mongoose from "mongoose";

const refreshSchema = new mongoose.Schema({
  user: {type:mongoose.Schema.Types.ObjectId, ref:"User",required:true, index:true},
  familyId:{type:String,required:true,index:true},
  hashToken:{type:String,required:true,unique:true},
  expiresAt:{type:Date, required:true},
  revokeAt:{type:Date, default:null},
  replacedByHashToken:{type:String, default:null},
}, { timestamps: true });

refreshSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

const RefreshModel = mongoose.model("RefreshModel", refreshSchema);

export default RefreshModel;
