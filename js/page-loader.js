(function () {
    "use strict";

    const loader = document.getElementById("pageLoader");
    if (!loader) return;

    const progressValue = document.getElementById("loaderProgressValue");
    const progressTrack = document.getElementById("loaderProgressTrack");
    const progressBar = document.getElementById("loaderProgressBar");
    let progress = 0;
    const loadingStartedAt = Date.now();

    function setProgress(value) {
        progress = Math.min(100, Math.max(progress, value));
        progressValue.textContent = progress + "%";
        progressTrack.setAttribute("aria-valuenow", String(progress));
        progressBar.style.width = progress + "%";
    }

    const progressTimer = window.setInterval(function () {
        const elapsed = Date.now() - loadingStartedAt;
        setProgress(Math.min(92, Math.floor(elapsed / 55)));
    }, 50);

    const pageReady = document.readyState === "complete"
        ? Promise.resolve()
        : new Promise(function (resolve) {
            window.addEventListener("load", resolve, { once: true });
        });
    const catalogReady = new Promise(function (resolve) {
        if (!document.getElementById("homeProducts")) {
            resolve();
            return;
        }
        window.addEventListener("knightshop-products-loaded", resolve, { once: true });
    });
    const minimumDisplayTime = new Promise(function (resolve) {
        window.setTimeout(resolve, 650);
    });
    const safetyTimeout = new Promise(function (resolve) {
        window.setTimeout(resolve, 5000);
    });

    Promise.race([
        Promise.all([pageReady, catalogReady, minimumDisplayTime]),
        safetyTimeout
    ]).then(function () {
        window.clearInterval(progressTimer);
        const finishTimer = window.setInterval(function () {
            setProgress(progress + 4);
            if (progress === 100) {
                window.clearInterval(finishTimer);
                loader.classList.add("page-loader--hidden");
                loader.setAttribute("aria-hidden", "true");
                document.body.classList.remove("page-loading");
                window.setTimeout(function () {
                    loader.remove();
                }, 500);
            }
        }, 30);
    });
}());
