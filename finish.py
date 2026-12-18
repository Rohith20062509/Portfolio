"""Compress completed Blender renders, filtering light noise before sharpening."""
import cv2 as cv,glob,os,numpy as np,oidn
cv.setNumThreads(2)
device=oidn.NewDevice()
oidn.CommitDevice(device)
for f in glob.glob("/tmp/r[0-9]*.png"):
 out="public/"+os.path.basename(f).replace("png","webp")
 if os.path.exists(out) and os.stat(out).st_mtime>os.stat(f).st_mtime:continue
 im=cv.imread(f,-1)
 if im is None:continue
 a=np.ascontiguousarray(im[:,:,2::-1],np.float32)/255
 h,w=a.shape[:2]
 clean=np.empty_like(a)
 filt=oidn.NewFilter(device,"RT")
 oidn.SetSharedFilterImage(filt,"color",a,oidn.FORMAT_FLOAT3,w,h)
 oidn.SetSharedFilterImage(filt,"output",clean,oidn.FORMAT_FLOAT3,w,h)
 oidn.CommitFilter(filt);oidn.ExecuteFilter(filt);oidn.ReleaseFilter(filt)
 rgb=np.clip(clean*255,0,255).astype('uint8')
 rgb=cv.addWeighted(rgb,1.32,cv.GaussianBlur(rgb,(0,0),1.45),-.32,0)
 im[:,:,:3]=rgb[:,:,::-1]
 cv.imwrite(out,im,[cv.IMWRITE_WEBP_QUALITY,95 if f.endswith('6.png') else 90])
 print(out,w,h,flush=True)
oidn.ReleaseDevice(device)
