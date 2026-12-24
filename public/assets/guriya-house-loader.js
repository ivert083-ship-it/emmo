let guriyaHouseLoad=null;
const panel=document.getElementById("dollTab");
function openGuriyaHouse(){
  if(!panel?.classList.contains("active"))return;
  if(!guriyaHouseLoad){
    guriyaHouseLoad=import("./guriya-3d-wardrobe.bundle.js").catch(error=>{
      guriyaHouseLoad=null;
      const status=document.getElementById("guriya3DWardrobeStatus");
      if(status)status.textContent="Guriya abhi nahi aa saki. Dobara koshish karein.";
      console.error("Guriya could not open:",error);
    });
  }
}
if(panel){new MutationObserver(openGuriyaHouse).observe(panel,{attributes:true,attributeFilter:["class"]});openGuriyaHouse();}
