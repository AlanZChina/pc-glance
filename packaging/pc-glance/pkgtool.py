"""Reads and rewrites single modules inside a PyInstaller side-loaded .pkg. Run with the Python the package was built with (3.13)."""
import marshal, struct, zlib
MAGIC=b'MEI\014\013\012\013\016'; CK='!8sIIII64s'; ENT='!IIIIBc'
def load(p):
    b=open(p,'rb').read(); i=b.rfind(MAGIC); m,ln,tp,tl,ver,lib=struct.unpack(CK,b[i:i+struct.calcsize(CK)])
    base=i+struct.calcsize(CK)-ln; toc=b[base+tp:base+tp+tl]; o=0; es=[]
    while o<len(toc):
        n,pos,cl,ul,cf,t=struct.unpack(ENT,toc[o:o+18]); name=toc[o+18:o+n].rstrip(b'\0').decode()
        es.append([name,cf,t,ul,b[base+pos:base+pos+cl]]); o+=n
    return dict(pre=b[:base],post=b[i+struct.calcsize(CK):],es=es,ver=ver,lib=lib)
def pyz(b):
    assert b[:4]==b'PYZ\0'; off=struct.unpack('!i',b[8:12])[0]; return b[:8],marshal.loads(b[off:])
def pyz_replace(b,name,code):
    head,toc=pyz(b); items=toc if isinstance(toc,list) else list(toc.items()); out=bytearray(b[:17].ljust(17,b'\0')); first=min(v[1] for _,v in items if v[2]); out=bytearray(b[:first]); new=[];hit=0
    for n,(typ,pos,ln) in items:
        d=b[pos:pos+ln]
        if n==name: d=zlib.compress(marshal.dumps(code),9); hit+=1
        new.append((n,(typ,len(out) if ln else pos,len(d)))); out+=d
    assert hit==1; off=len(out); out+=marshal.dumps(new if isinstance(toc,list) else dict(new)); out[8:12]=struct.pack('!i',off); return bytes(out)
def save(a,p):
    body=bytearray(); toc=bytearray()
    for name,cf,t,ul,d in a['es']:
        nb=name.encode()+b'\0'; n=18+len(nb); pad=(16-n%16)%16; n+=pad
        toc+=struct.pack(ENT,n,len(body),len(d),ul,cf,t)+nb+b'\0'*pad; body+=d
    L=len(body)+len(toc)+struct.calcsize(CK)
    open(p,'wb').write(a['pre']+body+toc+struct.pack(CK,MAGIC,L,len(body),len(toc),a['ver'],a['lib'])+a['post'])
def pyz_add(b,name,code):
    """A module the package did not have."""
    _,t=pyz(b); items=t if isinstance(t,list) else list(t.items()); off=max(v[1]+v[2] for _,v in items); d=zlib.compress(marshal.dumps(code),9)
    out=bytearray(b[:off]); items=list(items)+[(name,(0,off,len(d)))]; out+=d; q=len(out); out+=marshal.dumps(items if isinstance(t,list) else dict(items)); out[8:12]=struct.pack('!i',q); return bytes(out)
