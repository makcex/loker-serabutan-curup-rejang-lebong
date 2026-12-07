
const username=document.getElementById('username')
const password=document.getElementById('password')
const btn=document.getElementById('kirim')

btn.addEventListener('click', function() {
    fetch('/login',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
           
            username:username.value,
            password:password.value
        })
    })
    .then(res =>res.json())
    .then(data=> {
        if(data.success){
            location.href='/index.html'
        }
    })
})