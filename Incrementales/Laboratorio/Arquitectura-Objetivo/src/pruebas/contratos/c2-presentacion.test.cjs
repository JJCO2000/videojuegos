const assert=require("node:assert/strict"),test=require("node:test"),path=require("node:path");
const {target,previousBlob,reverseC2,blob}=require("./revertir-c2.cjs");
const root=path.resolve(__dirname,"../../..");
test("C2-01: exactly three redirections through existing port, exact predecessor hash",()=>assert.equal(blob(reverseC2(root,target)),previousBlob));
