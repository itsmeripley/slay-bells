# Average colour of each texture, used by the light baker for bounced light.
import cv2,glob,json
json.dump({f.split('/')[-1][:-7]:[round(float((cv2.imread(f)[...,::-1]/255.)[...,k].__pow__(2.2).mean()),3) for k in range(3)] for f in sorted(glob.glob('../assets/tex/*_c.webp'))},open('albedo.json','w'))
