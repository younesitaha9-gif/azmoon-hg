import zlib,struct,math
def make(size,path):
    S=size/512.0;W=H=size
    px=[bytearray(W*3) for _ in range(H)]
    def rect(x0,y0,x1,y1,c):
        x0=max(0,int(x0*S));x1=min(W,int(x1*S));y0=max(0,int(y0*S));y1=min(H,int(y1*S))
        if x1<=x0:return
        seg=bytes(c)*(x1-x0)
        for y in range(y0,y1):px[y][x0*3:x1*3]=seg
    def circle(cx,cy,r,c):
        cx*=S;cy*=S;r*=S
        for y in range(max(0,int(cy-r)),min(H,int(cy+r)+1)):
            dx=math.sqrt(max(0,r*r-(y-cy)**2))
            x0=max(0,int(cx-dx));x1=min(W,int(cx+dx)+1)
            if x1>x0:px[y][x0*3:x1*3]=bytes(c)*(x1-x0)
    def line(x0,y0,x1,y1,w,c):
        n=max(1,int(max(abs(x1-x0),abs(y1-y0))*S))
        for i in range(n+1):
            t=i/n;circle(x0+(x1-x0)*t,y0+(y1-y0)*t,w/2,c)
    def lerp(a,b,t):return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))
    for y in range(H):
        yy=y/S
        if yy<230:c=lerp((228,234,242),(206,214,226),yy/230)
        else:c=lerp((200,182,154),(170,150,122),(yy-230)/282)
        px[y][:]=bytes(c)*W
    rect(0,224,512,236,(140,132,120))
    rect(150,52,362,156,(84,96,112));rect(156,58,356,150,(250,251,252))
    for i,wd in enumerate((170,140,155,100)):
        rect(172,76+i*16,172+wd,81+i*16,(150,158,170))
    rect(150,156,362,164,(120,110,98))
    circle(432,92,34,(84,96,112));circle(432,92,29,(252,252,252))
    line(432,92,432,70,4,(50,56,66));line(432,92,450,100,4,(50,56,66));circle(432,92,4,(50,56,66))
    rows=[(250,64,34,100),(310,84,44,130),(385,110,58,170)]
    for (y,w,h,sp) in rows:
        for cx in (256-sp,256,256+sp):
            rect(cx-w/2+4,y+h*1.45,cx+w/2-4,y+h*1.45+7,(150,132,106))
            rect(cx-w/2+6,y+h*0.9,cx-w/2+6+w*0.07,y+h*1.45,(92,72,52))
            rect(cx+w/2-6-w*0.07,y+h*0.9,cx+w/2-6,y+h*1.45,(92,72,52))
            rect(cx-w/2,y+h*0.45,cx+w/2,y+h*0.9,(128,92,60))
            rect(cx-w/2,y,cx+w/2,y+h*0.45,(172,130,86))
            rect(cx-w*0.24,y+h*0.05,cx+w*0.24,y+h*0.40,(251,251,251))
            for k in range(3):
                rect(cx-w*0.19,y+h*(0.10+k*0.09),cx+w*0.19,y+h*(0.10+k*0.09)+max(1,h*0.025),(140,150,165))
    raw=b''.join(b'\x00'+bytes(r) for r in px)
    def ch(t,d):return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    open(path,'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',W,H,8,2,0,0,0))+ch(b'IDAT',zlib.compress(raw,9))+ch(b'IEND',b''))
make(512,'icon-512.png');make(192,'icon-192.png')
print('icons ok')
