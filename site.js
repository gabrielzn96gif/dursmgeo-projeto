var ano=document.getElementById('a');if(ano)ano.textContent=new Date().getFullYear();
var mb=document.querySelector('.mb'),nv=document.getElementById('n');
if(mb&&nv)mb.addEventListener('click',function(){nv.classList.toggle('open')});
