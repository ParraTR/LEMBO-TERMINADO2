document.addEventListener("DOMContentLoaded", function(){
    fetch("../components/formulariodatos.html")
    .then(response => response.text())
    .then(data => {
        document.querySelector(".form").innerHTML = data;
    })
    .catch(error => console.error("Error cargando el formulario: ", error));
});