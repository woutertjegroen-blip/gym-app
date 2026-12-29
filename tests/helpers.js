const os = require('os'), path = require('path');
const OUT = process.env.GYM_OUT || path.join(os.tmpdir(), 'gym-tests');
module.exports = { get chromium() { return require('playwright').chromium; }, get devices() { return require('playwright').devices; }, BASE: process.env.GYM_BASE, PREVIEW: process.env.GYM_PREVIEW, OUT, FIX: OUT + '/data', N: 120 };
