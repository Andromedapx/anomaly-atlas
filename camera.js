/* Pure camera geometry shared by the browser controls and navigation checks. */
(function(root){
  class AtlasCamera{
    constructor(width=1000,height=540,maxZoom=4){this.worldWidth=width;this.worldHeight=height;this.maxZoom=maxZoom;this.reset();}
    get zoom(){return this.worldWidth/this.w;}
    reset(){this.x=0;this.y=0;this.w=this.worldWidth;this.h=this.worldHeight;return this;}
    clamp(){this.x=Math.max(0,Math.min(this.worldWidth-this.w,this.x));this.y=Math.max(0,Math.min(this.worldHeight-this.h,this.y));return this;}
    zoomTo(value,anchor=[this.x+this.w/2,this.y+this.h/2]){const z=Math.max(1,Math.min(this.maxZoom,value)),w=this.worldWidth/z,h=this.worldHeight/z;this.x=anchor[0]-(anchor[0]-this.x)*w/this.w;this.y=anchor[1]-(anchor[1]-this.y)*h/this.h;this.w=w;this.h=h;return this.clamp();}
    focus(point,zoom=2.4){const z=Math.max(1,Math.min(this.maxZoom,zoom));this.w=this.worldWidth/z;this.h=this.worldHeight/z;this.x=point[0]-this.w/2;this.y=point[1]-this.h/2;return this.clamp();}
    pan(dx,dy){this.x+=dx;this.y+=dy;return this.clamp();}
    view(){return [this.x,this.y,this.w,this.h];}
  }
  if(typeof module!=='undefined'&&module.exports)module.exports=AtlasCamera;else root.AtlasCamera=AtlasCamera;
})(typeof window!=='undefined'?window:globalThis);
