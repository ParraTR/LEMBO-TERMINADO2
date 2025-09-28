document.addEventListener("DOMContentLoaded", () => {
    fetch("/frontend/public/views/components/formulario-acciones.html")

        .then(response => {
            if (!response.ok) {
                throw new Error("No se pudo cargar el componente.");
            }
            return response.text();
        })
        .then(data => {
            document.getElementById("action__buttons").innerHTML = data;
        })
        .catch(error => console.error("Error cargando el componente:", error));
});
