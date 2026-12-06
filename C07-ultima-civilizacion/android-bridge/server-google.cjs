'use strict';
// Compatibility entry point. Provider rules live only in provider.cjs.
// Server-side only, never bundle into Android assets.
module.exports=require('./provider.cjs');
