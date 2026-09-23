import bcrypt from "bcrypt";


const hashPassword = async (password) => {
  return await bcrypt.hash(password, 10)
};

const compareHashPassword = async (plainPass, encryptedPass) => {
  return await bcrypt.compare(plainPass, encryptedPass);
};


export {
  hashPassword,
  compareHashPassword
}
