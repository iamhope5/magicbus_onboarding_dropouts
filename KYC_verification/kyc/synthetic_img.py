from PIL import Image,ImageDraw,ImageFont
img=Image.new("RGB",(900,300),"white")
d=ImageDraw.Draw(img)
font=ImageFont.load_default()
d.text((20,30),"John Doe",fill="black",font=font)
d.text((20,80),"1990-01-15",fill="black",font=font)
d.text((20,130),"123 Main St",fill="black",font=font)
img.save(r"C:\Users\AYadav\Documents\kyc\synthetic_id.png")
