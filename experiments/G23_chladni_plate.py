#!/usr/bin/env python3
"""G23: idealized simply-supported Kirchhoff-Love thin rectangular plate modes."""
import argparse,base64,json,math,struct,zlib
from pathlib import Path

def rigidity(E,h,nu):
    if E<=0 or h<=0 or not -1<nu<0.5: raise ValueError("invalid plate material parameters")
    return E*h**3/(12*(1-nu**2))

def frequency(m,n,a,b,E,rho,h,nu):
    if min(m,n)<1 or min(a,b,rho)<=0: raise ValueError("mode, dimensions and density must be positive")
    D=rigidity(E,h,nu)
    omega=math.pi**2*math.sqrt(D/(rho*h))*((m/a)**2+(n/b)**2)
    return omega/(2*math.pi)

def mode_shape(x,y,m,n,a,b):
    return math.sin(m*math.pi*x/a)*math.sin(n*math.pi*y/b)

def nodal_lines(m,n):
    return {"internal_vertical_x_over_length":[k/m for k in range(1,m)],
            "internal_horizontal_y_over_length":[k/n for k in range(1,n)]}

def png_rgb(w,h,pixels):
    raw=b"".join(b"\x00"+bytes(c for p in pixels[y*w:(y+1)*w] for c in p) for y in range(h))
    def chunk(k,data):
        v=k+data
        return struct.pack(">I",len(data))+v+struct.pack(">I",zlib.crc32(v)&0xffffffff)
    return b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",w,h,8,2,0,0,0))+chunk(b"IDAT",zlib.compress(raw,9))+chunk(b"IEND",b"")

def svg_mode(m,n,f,a,b,path,res=160):
    canvas,margin=760,80
    maxside=canvas-2*margin
    aspect=a/b
    pw,ph=(maxside,maxside/aspect) if aspect>=1 else (maxside*aspect,maxside)
    x0,y0=(canvas-pw)/2,(canvas-ph)/2
    pixels=[]
    for iy in range(res):
        y=(iy+.5)/res*b
        for ix in range(res):
            x=(ix+.5)/res*a;v=mode_shape(x,y,m,n,a,b);s=min(1,abs(v))
            if abs(v)<1e-10:c=(255,255,255)
            elif v>0:
                z=round(245-115*s);c=(max(0,z-18),max(0,z-5),245)
            else:
                z=round(245-115*s);c=(245,max(0,z-25),max(0,z-35))
            pixels.append(c)
    encoded=base64.b64encode(png_rgb(res,res,pixels)).decode("ascii")
    parts=['<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="760" height="760" viewBox="0 0 760 760">',
      '<rect width="100%" height="100%" fill="white"/>',
      '<text x="380" y="35" text-anchor="middle" font-family="Arial" font-size="22">Mode ('+str(m)+','+str(n)+') — '+format(f,'.2f')+' Hz</text>',
      '<image x="'+format(x0,'.2f')+'" y="'+format(y0,'.2f')+'" width="'+format(pw,'.2f')+'" height="'+format(ph,'.2f')+'" preserveAspectRatio="none" href="data:image/png;base64,'+encoded+'" xlink:href="data:image/png;base64,'+encoded+'"/>',
      '<rect x="'+format(x0,'.2f')+'" y="'+format(y0,'.2f')+'" width="'+format(pw,'.2f')+'" height="'+format(ph,'.2f')+'" fill="none" stroke="#111827" stroke-width="2"/>']
    nodes=nodal_lines(m,n)
    for q in nodes["internal_vertical_x_over_length"]:
        x=x0+q*pw;parts.append('<line x1="'+str(x)+'" y1="'+str(y0)+'" x2="'+str(x)+'" y2="'+str(y0+ph)+'" stroke="#111827" stroke-width="1.2"/>')
        for y in range(8,max(8,int(ph)-8),17):parts.append('<circle cx="'+str(x)+'" cy="'+str(y0+y)+'" r="2" fill="#d59b3d"/>')
    for q in nodes["internal_horizontal_y_over_length"]:
        y=y0+q*ph;parts.append('<line x1="'+str(x0)+'" y1="'+str(y)+'" x2="'+str(x0+pw)+'" y2="'+str(y)+'" stroke="#111827" stroke-width="1.2"/>')
        for x in range(8,max(8,int(pw)-8),17):parts.append('<circle cx="'+str(x0+x)+'" cy="'+str(y)+'" r="2" fill="#d59b3d"/>')
    parts += ['<text x="380" y="738" text-anchor="middle" font-family="Arial" font-size="14">Simply-supported rectangular thin-plate approximation</text>','</svg>']
    Path(path).write_text("\n".join(parts),encoding="utf-8")

def simulate(modes,params,out):
    out=Path(out);out.mkdir(parents=True,exist_ok=True);rows=[]
    a,b=params["length_x_m"],params["length_y_m"]
    for m,n in modes:
        f=frequency(m,n,a,b,params["young_pa"],params["density_kg_m3"],params["thickness_m"],params["poisson_ratio"])
        nodes=nodal_lines(m,n);name="G23-mode-"+str(m)+"-"+str(n)+".svg"
        svg_mode(m,n,f,a,b,out/name)
        rows.append({"mode_indices":[m,n],"natural_frequency_hz":f,
          "internal_vertical_nodal_lines":len(nodes["internal_vertical_x_over_length"]),
          "internal_horizontal_nodal_lines":len(nodes["internal_horizontal_y_over_length"]),
          "internal_nodal_lines":nodes,"svg":name})
    return {"experiment":"LOGOS G23 — idealized Chladni plate modal simulation",
      "model":"Kirchhoff-Love thin isotropic rectangular plate; simply supported on all four edges",
      "plate_parameters":params,"flexural_rigidity_n_m":rigidity(params["young_pa"],params["thickness_m"],params["poisson_ratio"]),
      "modes":rows,
      "equations":{"flexural_rigidity":"D = E h^3 / (12 (1 - nu^2))",
        "angular_frequency":"omega_mn = pi^2 sqrt(D/(rho h)) ((m/a)^2 + (n/b)^2)",
        "frequency":"f_mn = omega_mn/(2 pi)",
        "mode_shape":"w_mn(x,y) = sin(m pi x/a) sin(n pi y/b)"},
      "interpretation_limits":[
        "This is a simply-supported thin-plate model, not a finite-element model of a specific free or clamped plate.",
        "Real mode shapes and resonant frequencies depend on material, thickness, geometry, support, forcing and damping.",
        "The gold dots illustrate particle accumulation at nodes; granular motion is not simulated.",
        "Frequency selects among the plate's natural modes; it does not define a universal material geometry independent of boundary conditions."]}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--modes",default="1,1;2,1;2,2;3,2;4,3")
    p.add_argument("--length-x-mm",type=float,default=300);p.add_argument("--length-y-mm",type=float,default=300)
    p.add_argument("--thickness-mm",type=float,default=1);p.add_argument("--young-gpa",type=float,default=69)
    p.add_argument("--density-kg-m3",type=float,default=2700);p.add_argument("--poisson-ratio",type=float,default=.33)
    p.add_argument("--out-dir",default="G23-output");a=p.parse_args()
    try:modes=[tuple(map(int,x.split(","))) for x in a.modes.split(";")]
    except ValueError:p.error("modes must look like 1,1;2,1;3,2")
    if not modes or any(len(x)!=2 or min(x)<1 for x in modes):p.error("each mode needs positive m,n indices")
    params={"length_x_m":a.length_x_mm/1000,"length_y_m":a.length_y_mm/1000,
      "thickness_m":a.thickness_mm/1000,"young_pa":a.young_gpa*1e9,
      "density_kg_m3":a.density_kg_m3,"poisson_ratio":a.poisson_ratio}
    r=simulate(modes,params,a.out_dir)
    Path(a.out_dir,"G23-results.json").write_text(json.dumps(r,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(r,indent=2))
if __name__=="__main__":main()
