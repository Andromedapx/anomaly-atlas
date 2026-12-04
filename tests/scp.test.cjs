const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),context={window:{}};vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root,'scp.js'),'utf8'),context);
const list=context.window.ATLAS_SCP;
test('SCP fiction entries are credited, licensed and kept apart from real cases',()=>{
  assert.ok(list.length>=15);assert.equal(new Set(list.map(s=>s.id)).size,list.length);
  for(const s of list){
    assert.match(s.id,/^SCP-\d{3,4}$/);assert.match(s.url,/^https:\/\/scp-wiki\.wikidot\.com\/scp-\d+$/);
    assert.ok(s.authors&&s.text&&s.place&&s.name,s.id);assert.ok(['story','region','estimate'].includes(s.loc),s.id);
    assert.ok(['Safe','Euclid','Keter','Thaumiel','Neutralized'].includes(s.cls),s.id);
    assert.ok(Number.isFinite(s.lat)&&Number.isFinite(s.lon),s.id);
    if(s.img){assert.ok(fs.existsSync(path.join(root,s.img.src)),s.img.src);assert.ok(s.img.credit,s.id);assert.match(s.img.license,/^(Public domain|CC0|CC BY(-SA)? [\d.]+)$/,s.id);}
    else assert.ok(s.censor&&s.shape,s.id+' needs an original censored graphic');
    assert.ok(!/(^|_)SRC-/.test(s.id));
  }
  assert.equal(context.window.ATLAS_SCP_LICENSE.name,'CC BY-SA 3.0');
});
