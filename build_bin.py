import sys, struct, hashlib
src = sys.argv[1] if len(sys.argv)>1 else 'NETSECUREPRO-IA-AI23N-BUILD-HTML-EXEC.html'
dst = sys.argv[2] if len(sys.argv)>2 else 'NETSECUREPRO-IA-AI23N-RUNTIME.bin'
html = open(src,'rb').read()
magic = b'AI23N\x00\x02\x03'
data = magic + struct.pack('>I', len(html)) + b'NETSECUREPRO-IA-AI23N-v2.3\x00' + html
open(dst,'wb').write(data)
print('BIN:', len(data), 'octets')
print('SHA256:', hashlib.sha256(data).hexdigest())
print('MAGIC:', data[:8].hex(' '))
