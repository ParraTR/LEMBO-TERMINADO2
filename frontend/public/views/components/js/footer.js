document.addEventListener("DOMContentLoaded", function(){
    fetch("/frontend/public/views/components/footer.html")
    .then(response => response.text())
    .then(data => {
        document.querySelector(".footerModule").innerHTML = data;
    })
    .catch(error => console.error("Error cargando el footer: ", error));
});