const assert=require("node:assert/strict"),test=require("node:test"),path=require("node:path");
const {targets,reverseD3,blob}=require("./revertir-d3.cjs");
const root=path.resolve(__dirname,"../../..");
for(const [target,expected] of Object.entries(targets))test("D3: exact redirections via existing port and predecessor hash "+target,()=>assert.equal(blob(reverseD3(root,target)),expected.previousBlob));
