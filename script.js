
    // Animacja przy przewijaniu
const faders = document.querySelectorAll('.fade-in');
const appearOptions = { threshold: 0.2, rootMargin: "0px 0px -50px 0px" };
const appearOnScroll = new IntersectionObserver(function(entries, observer){
    entries.forEach(entry => {
        if(entry.isIntersecting){
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        }
    });
}, appearOptions);

    faders.forEach(fader => {
    appearOnScroll.observe(fader);
});

//nawigacja
document.addEventListener("DOMContentLoaded", () => {
    const buttons = document.querySelectorAll(".main-nav button");
    const views = document.querySelectorAll(".view");

    buttons.forEach(btn => {
        btn.addEventListener("click", () => {
            const view = btn.dataset.view;

            // reset widoków i aktywnych przycisków
            views.forEach(v => v.classList.remove("active"));
            buttons.forEach(b => b.classList.remove("active"));

            // aktywuj wybrany widok
            const target = document.getElementById(view);
            if(target) {
                target.classList.add("active");
            }

            btn.classList.add("active");

            // scroll na górę po kliknięciu
            window.scrollTo({top:0, behavior:"smooth"});
        });
    });
});


//buttony organizatorzy
document.addEventListener("DOMContentLoaded", () => {
    const buttons = document.querySelectorAll(".role-buttons button");
    const contents = document.querySelectorAll(".role-content");

    buttons.forEach(btn => {
        btn.addEventListener("click", () => {
            const role = btn.dataset.role;

            // reset active
            buttons.forEach(b => b.classList.remove("active"));
            contents.forEach(c => c.classList.remove("active"));

            // aktywuj kliknięty
            btn.classList.add("active");
            document.getElementById(role).classList.add("active");
        });
    });
});


//placeholder organizatorzy
document.addEventListener("DOMContentLoaded", () => {
    const placeholder = "img/pcs/placeholder.png";
    const cache = new Map();

    document.querySelectorAll("img.avatar").forEach(img => {
        const src = img.dataset.src;

        if (!src) {
            img.src = placeholder;
            return;
        }

        if (cache.has(src)) {
            img.src = cache.get(src);
            return;
        }

        const test = new Image();
        test.src = src;

        test.onload = () => {
            cache.set(src, src);
            img.src = src;
        };

        test.onerror = () => {
            cache.set(src, placeholder);
            img.src = placeholder;
        };
    });
});





//buttony transmisje
document.addEventListener("DOMContentLoaded", () => {
    const buttons = document.querySelectorAll(".live-buttons button");
    const player = document.getElementById("player");

    
    // --- TWITCH ---
    const twitchChannel = "mythicseries";
    //const twitchParent = "mythicseries.pl";
    //const twitchParent = "37.60.234.125";
    //const twitchParent = "127.0.0.1";
    const twitchParent = window.location.hostname;
    player.src = `https://player.twitch.tv/?channel=${twitchChannel}&parent=${twitchParent}`

    // --- YOUTUBE ---
    const API_KEY = "AIzaSyCIDvPAb3bBiGsfD1nQTFePHK-rE8vt28U";
    const CHANNEL_ID = "UCsZuyQhOUomkYjsAEqYiwDA";
    //const CHANNEL_ID = "UCKUxpHcGYIbq5nB7kV-kUGg"; //jaskierbb
    const PLAYLIST_ID = CHANNEL_ID.replace(/^UC/, "UU");

    let youtubeVideoId = null;

    // Fetch ostatni film YouTube
    fetch(`https://www.googleapis.com/youtube/v3/search?key=${API_KEY}&channelId=${CHANNEL_ID}&part=snippet,id&order=date&maxResults=1`)
        .then(res => res.json())
        .then(data => {
            youtubeVideoId = data.items[0].id.videoId;
        })
        .catch(err => console.error("YouTube API error:", err));
    

    buttons.forEach(btn => {
        btn.addEventListener("click", () => {
            const platform = btn.dataset.platform;

            // ustawianie src
            if(platform === "twitch") {
                player.src = `https://player.twitch.tv/?channel=${twitchChannel}&parent=${twitchParent}`;
            } else if(platform === "youtube") {
                if(youtubeVideoId) {
                    player.src = `https://www.youtube.com/embed/${youtubeVideoId}`;
                } else {
                    if (confirm("Brak filmów. Otworzyć kanał YouTube?")) {
                        window.open(`https://www.youtube.com/channel/${CHANNEL_ID}`, "_blank");
                    }
                    return;
                }
            }

            // aktywna klasa
            buttons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
        });
    });
});




function showView(viewId) {
    // 1. Przełączanie widoków (sekcje .view)
    const views = document.querySelectorAll('.view');
    views.forEach(v => v.classList.remove('active'));
    
    const targetView = document.getElementById(viewId);
    if (targetView) {
        targetView.classList.add('active');
    }

    // 2. AKTUALIZACJA PASKA NAWIGACJI (Twoje buttony)
    // Szukamy wszystkich przycisków wewnątrz klasy .main-nav
    const navButtons = document.querySelectorAll('.main-nav button'); 
    
    navButtons.forEach(btn => {
        // Usuwamy klasę active ze wszystkich przycisków w menu
        btn.classList.remove('active');
        
        // Jeśli data-view przycisku zgadza się z ID widoku - dajemy mu active
        if (btn.getAttribute('data-view') === viewId) {
            btn.classList.add('active');
        }
    });

    // 3. Powrót na górę strony
    window.scrollTo(0, 0);
}






document.addEventListener("DOMContentLoaded", () => {
    let rulebookLoaded = false;
    const container = document.getElementById("rulebook");
    const btn = document.querySelector("[data-view='rulebook']");

    async function loadRulebook() {
        if (rulebookLoaded || !container) return;
        rulebookLoaded = true;

        container.innerHTML = "<p>Ładowanie regulaminu...</p>";

        try {
            // Pobieramy gotowy HTML wygenerowany przez Docker
            const res = await fetch("rulebook.html"); 

            if (!res.ok) throw new Error("Brak pliku HTML regulaminu");

            const html = await res.text();
            container.innerHTML = html;

            // Po wstrzyknięciu HTML, poprawiamy grafiki
            enhanceImages(container);

        } catch (e) {
            console.error("Błąd ładowania:", e);
            container.innerHTML = "<p>Błąd ładowania regulaminu.</p>";
            rulebookLoaded = false; // Pozwalamy spróbować ponownie w razie błędu
        }
    }

    const imageMap = {
        image1: { label: "Sygnet Mythic Series", class: "logo" },
        image2: { label: "Logotyp Mythic Series", class: "logo spaced" }
    };

    function enhanceImages(wrapper) {
        wrapper.querySelectorAll("img").forEach(img => {
            const src = img.getAttribute("src");
            if (!src) return;

            // Bezpieczne wyciąganie nazwy pliku bez względu na ścieżkę
            const key = src.split("/").pop().split(".")[0];
            const meta = imageMap[key];
    
            if (!meta) return;
    
            const figure = document.createElement("figure");
            figure.className = meta.class;
    
            const newImg = img.cloneNode(true);
            newImg.alt = meta.label;
    
            const caption = document.createElement("figcaption");
            caption.textContent = meta.label;
    
            figure.appendChild(newImg);
            figure.appendChild(caption);
    
            img.replaceWith(figure);
        });
    }

    // Wywołanie na kliknięcie przycisku
    if (btn) {
        btn.addEventListener("click", loadRulebook);
    }

    // AUTO-LOAD: Jeśli kontener jest na ekranie, a przycisk nie został kliknięty
    if (container && container.offsetParent !== null) {
        loadRulebook();
    }
});
