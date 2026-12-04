function alternarMenuResponsive() {
    const navPrincipal = document.getElementById("menuPrincipal");
    if (navPrincipal.className === "") {
        navPrincipal.className = "responsive";
    } else {
        navPrincipal.className = "";
    }
}

function ampliarVideoGuia() {
    const videoGuia = document.getElementById("videoGuia");
    if (videoGuia) {
        if (videoGuia.requestFullscreen) {
            videoGuia.requestFullscreen();
        } else if (videoGuia.webkitRequestFullscreen) {
            videoGuia.webkitRequestFullscreen();
        }
    }
}

function personalizarCuadrosYFlexbox() {
    const contenedorMain = document.querySelector("main");
    if (!contenedorMain) return;

    const primerCuadro = contenedorMain.firstElementChild;
    const ultimoCuadro = contenedorMain.lastElementChild;
    const todosLosCuadros = contenedorMain.children;

    if (primerCuadro) {
        primerCuadro.style.borderTop = "4px solid #3399cc";
        primerCuadro.style.borderRadius = "6px";

        const siguienteCuadro = primerCuadro.nextElementSibling;
        if (siguienteCuadro) {
            siguienteCuadro.style.borderTop = "4px solid #103754";
            siguienteCuadro.style.borderRadius = "6px";
        }
    }

    if (ultimoCuadro && ultimoCuadro !== primerCuadro) {
        ultimoCuadro.style.boxShadow = "0 4px 12px rgba(16, 55, 84, 0.12)";
    }

    for (let i = 0; i < todosLosCuadros.length; i++) {
        todosLosCuadros[i].style.transition = "all 0.25s ease";

        todosLosCuadros[i].addEventListener("mouseenter", function () {
            this.style.borderColor = "#3399cc";
            this.style.transform = "translateY(-2px)";
            if (this.previousElementSibling) {
                this.previousElementSibling.style.opacity = "0.92";
            }
        });

        todosLosCuadros[i].addEventListener("mouseleave", function () {
            this.style.borderColor = "#cccccc";
            this.style.transform = "translateY(0)";
            if (this.previousElementSibling) {
                this.previousElementSibling.style.opacity = "1";
            }
        });
    }

    const cajasFlex = document.querySelectorAll(".caja-guia-animada");
    for (let i = 0; i < cajasFlex.length; i++) {
        const caja = cajasFlex[i];
        const hijoTexto = caja.firstElementChild;
        const hijoVideo = caja.lastElementChild;

        if (hijoTexto && hijoVideo) {
            hijoTexto.parentElement.style.borderRadius = "6px";
            hijoTexto.style.paddingRight = "10px";
        }
    }
}

window.addEventListener("DOMContentLoaded", function () {
    personalizarCuadrosYFlexbox();
});