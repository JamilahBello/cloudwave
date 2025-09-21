import dotenv from 'dotenv';


dotenv.config({path: `.env.${process.env.NODE_ENV || 'local'}`});

const CONFIG = {
  PORT: process.env.PORT || 3001,
  NODE_ENV: process.env.NODE_ENV || 'development',
};

export default CONFIG;
