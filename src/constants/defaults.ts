const defaults = {
  storage: process.env.NODE_ENV === 'production' ? "s3" : "local",
};

export default defaults;
