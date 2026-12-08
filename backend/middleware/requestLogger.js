function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = (Number(process.hrtime.bigint() - start) / 1e6).toFixed(2);
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [${req.method}] [${req.originalUrl}] [${res.statusCode}] [${durationMs} ms]`);
  });

  next();
}

module.exports = requestLogger;
