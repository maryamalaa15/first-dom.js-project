
/* +++++ Dom Events: +++++*/
// Click Event

const clickButton = document.getElementById("clickButton")
// clickButton.addEventListener("click", function() {
//     alert("click me button")
// })

// clickButton.addEventListener("dblclick", function() {
//     alert("click me button")
// })

// Mouse Over Event
 const hoverDiv = document.getElementById("hoverDiv");
 hoverDiv.addEventListener("mouseover", function() {
   console.log("Mouse is over the div!");
 });

  hoverDiv.addEventListener("mouseout", function() {
   console.log("Mouse is out of the div!");
 });