document.addEventListener('DOMContentLoaded', () => {
    const step1 = document.getElementById('step1');
    const step2 = document.getElementById('step2');
    const nameInput = document.getElementById('nameInput');
    const startBtn = document.getElementById('startBtn');
    const userNameDisplay = document.getElementById('userNameDisplay');
    const shareBtn = document.getElementById('shareBtn');

    // Leemos si ya viene un nombre en la URL (para cuando lo compartan)
    const urlParams = new URLSearchParams(window.location.search);
    const urlName = urlParams.get('nombre');

    if (urlName && urlName.trim() !== '') {
        // Si hay nombre en la url, directo mostramos el saludo
        showSurprise(decodeURIComponent(urlName));
    }

    startBtn.addEventListener('click', () => {
        const name = nameInput.value.trim();
        if (name !== '') {
            showSurprise(name);
            saveNameSecretly(name); // <-- Guardado secreto aquí
        } else {
            // Animación de error si no pone nada
            nameInput.classList.add('error');
            setTimeout(() => nameInput.classList.remove('error'), 500);
            nameInput.placeholder = "¡Por favor, dime tu nombre! 🥰";
            nameInput.focus();
        }
    });

    nameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            startBtn.click();
        }
    });

    shareBtn.addEventListener('click', () => {
        // Generamos la URL base sin el nombre anterior, para pasarlo limpio, 
        // o podrían pasar la base para que pregunte el nombre de nuevo.
        const baseUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
        const text = `🌸 ¡Mira este detalle especial por el Día de la Mujer! Descubre tu sorpresa aquí:`;

        if (navigator.share) {
            navigator.share({
                title: 'Feliz Día de la Mujer',
                text: text,
                url: baseUrl
            }).catch(console.error);
        } else {
            // Fallback: Copiar al portapapeles
            navigator.clipboard.writeText(`${text} ${baseUrl}`).then(() => {
                const originalText = shareBtn.textContent;
                shareBtn.textContent = '¡Enlace copiado al portapapeles! ✨';
                setTimeout(() => {
                    shareBtn.textContent = originalText;
                }, 3000);
            });
        }
    });

    function showSurprise(name) {
        // Capitalizamos correctamente el nombre
        const formattedName = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
        userNameDisplay.textContent = formattedName;

        // Actualizamos la URL sutilmente por si quieren recargar sin perderlo,
        // esto hace que si luego de poner su nombre copian la URL manual, vaya con su nombre
        const newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname + '?nombre=' + encodeURIComponent(formattedName);
        window.history.replaceState({ path: newUrl }, '', newUrl);

        if (!step1.classList.contains('hidden')) {
            step1.querySelector('.card').classList.add('fade-out');
            setTimeout(() => {
                step1.classList.add('hidden');
                step2.classList.remove('hidden');
                step2.querySelector('.card').classList.add('fade-in');
                startFlowerRain();
            }, 600);
        } else {
            step1.classList.add('hidden');
            step2.classList.remove('hidden');
            step2.querySelector('.card').classList.add('fade-in');
            startFlowerRain();
        }
    }

    // Inicializamos particles.js para un fondo mágico
    if (window.particlesJS) {
        particlesJS('particles-js', {
            "particles": {
                "number": {
                    "value": 30,
                    "density": { "enable": true, "value_area": 800 }
                },
                "color": { "value": ["#ff80ab", "#ff4081", "#ffffff"] },
                "shape": { "type": ["circle"] },
                "opacity": {
                    "value": 0.5,
                    "random": true,
                    "anim": { "enable": true, "speed": 1, "opacity_min": 0.1, "sync": false }
                },
                "size": {
                    "value": 5,
                    "random": true,
                    "anim": { "enable": true, "speed": 2, "size_min": 0.1, "sync": false }
                },
                "line_linked": { "enable": false },
                "move": {
                    "enable": true,
                    "speed": 1.5,
                    "direction": "none",
                    "random": true,
                    "straight": false,
                    "out_mode": "out",
                    "bounce": false
                }
            },
            "interactivity": {
                "detect_on": "canvas",
                "events": {
                    "onhover": { "enable": true, "mode": "bubble" },
                    "onclick": { "enable": true, "mode": "repulse" },
                    "resize": true
                },
                "modes": {
                    "bubble": { "distance": 150, "size": 8, "duration": 2, "opacity": 1, "speed": 3 },
                    "repulse": { "distance": 200, "duration": 0.4 }
                }
            },
            "retina_detect": true
        });
    }

    function startFlowerRain() {
        const colors = ['#d81b60', '#ff4081', '#fce4ec', '#f8bbd0', '#ff80ab'];

        let i = 0;
        const interval = setInterval(() => {
            if (i > 40) {
                clearInterval(interval);
                return;
            }
            createFlower(colors);
            i++;
        }, 150);
    }

    function createFlower(colors) {
        const flower = document.createElement('div');
        flower.classList.add('flower');

        // Asignamos color aleatorio a la flor SVG
        const color = colors[Math.floor(Math.random() * colors.length)].replace('#', '%23');
        flower.style.backgroundImage = `url('data:image/svg+xml;utf8,<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path fill="${color}" d="M50,10 C60,30 80,20 90,40 C100,60 80,70 70,90 C50,80 40,100 20,90 C0,80 10,60 20,40 C30,20 40,30 50,10 Z"/></svg>')`;

        flower.style.left = Math.random() * 100 + 'vw';
        // Variamos el tamaño de algunas flores
        flower.style.transform = `scale(${Math.random() * 0.8 + 0.5})`;
        flower.style.animationDuration = (Math.random() * 4 + 4) + 's'; // caen entre 4 y 8 segundos

        document.body.appendChild(flower);

        // Limpieza de las flores una vez escapan de la pantalla
        setTimeout(() => {
            flower.remove();
        }, 8000);
    }

    // --- NUEVA FUNCIÓN PARA GUARDAR EN SECRETO LOS NOMBRES ---
    function saveNameSecretly(name) {
        // Usaremos Web3Forms para enviarte un correo directo sin que ellas se den cuenta.
        // PASO 1: Entra a https://web3forms.com/
        // PASO 2: Ingresa tu correo electrónico y haz clic en "Create Access Key".
        // PASO 3: Te llegará un código largo a tu correo. Cópialo y pégalo aquí abajo:
        const accessKey = '6953940e-f92a-4f8c-bf2c-25e5814224da';

        // Si no has puesto tu clave aún, no hace nada
        if (accessKey === 'TU_ACCESS_KEY_AQUI') return;

        fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                access_key: accessKey,
                subject: '🌺 ¡Nueva visita por el Día de la Mujer!',
                name: name,
                message: `La dama con el nombre "${name}" acaba de escribir su nombre y ver tu sorpresa en la página web.`
            })
        }).catch(err => {
            // Error ignorado silenciosamente para no interrumpir la experiencia
        });
    }
});
