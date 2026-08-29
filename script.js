document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       ELEMENTS
    ===================================================== */

    const hero = document.querySelector(".hero");
    const canvas = document.getElementById("sequence-canvas");

    const heroContent = document.querySelector(".hero-content");
    const navbar = document.querySelector(".navbar");
    const heroBottom = document.querySelector(".hero-bottom");
    const overlay = document.querySelector(".hero-overlay");

    if (!hero || !canvas) return;


    /* =====================================================
       GSAP
    ===================================================== */

    gsap.registerPlugin(ScrollTrigger);

    ScrollTrigger.config({
        ignoreMobileResize: true
    });

    const isMobile =
        window.matchMedia("(max-width: 768px)").matches;


    /* =====================================================
       CONFIGURATION
    ===================================================== */

    const FRAME_COUNT = 460;

    const FRAME_PATH = (index) => {

        const frameNumber =
            String(index + 1).padStart(4, "0");

        return `assets/sequence/frame_${frameNumber}.jpg`;

    };


    /* =====================================================
       CANVAS
    ===================================================== */

    const ctx = canvas.getContext("2d");

    const images = new Array(FRAME_COUNT);

    let canvasWidth = 0;
    let canvasHeight = 0;


    /* =====================================================
       FRAME STATE
    ===================================================== */

    const sequenceState = {
        frame: 0
    };


    /* =====================================================
       LOAD FRAME
    ===================================================== */

    function loadFrame(index) {

        return new Promise((resolve) => {

            const image = new Image();

            image.onload = () => {

                images[index] = image;

                resolve(image);

            };

            image.onerror = () => {

                console.warn(
                    `Could not load frame ${index + 1}`
                );

                resolve(null);

            };

            image.src = FRAME_PATH(index);

        });

    }


    /* =====================================================
       LOAD IMAGE SEQUENCE
    ===================================================== */

    async function loadSequence() {

        console.log(
            `Loading ${FRAME_COUNT} frames...`
        );


        /*
            Load all frames in parallel.
        */

        const promises = [];

        for (
            let i = 0;
            i < FRAME_COUNT;
            i++
        ) {

            promises.push(
                loadFrame(i)
            );

        }


        await Promise.all(promises);


        console.log(
            "Image sequence loaded."
        );


        resizeCanvas();


        /*
            Draw the first sequence frame.

            It remains underneath the initial
            hero.jpg because the canvas is still
            invisible.
        */

        drawFrame(0);


        /*
            Refresh ScrollTrigger measurements.
        */

        ScrollTrigger.refresh();


        /*
            Start the GSAP animation.
        */

        createScrollAnimation();

    }


    /* =====================================================
       RESIZE CANVAS
    ===================================================== */

    function resizeCanvas() {

        const rect =
            canvas.getBoundingClientRect();


        const pixelRatio =
            Math.min(
                window.devicePixelRatio || 1,
                2
            );


        canvasWidth =
            rect.width;


        canvasHeight =
            rect.height;


        canvas.width =
            Math.floor(
                canvasWidth * pixelRatio
            );


        canvas.height =
            Math.floor(
                canvasHeight * pixelRatio
            );


        ctx.setTransform(
            pixelRatio,
            0,
            0,
            pixelRatio,
            0,
            0
        );


        drawFrame(
            Math.round(
                sequenceState.frame
            )
        );

    }


    /* =====================================================
       DRAW FRAME
    ===================================================== */

    function drawFrame(frameIndex) {

        const image =
            images[frameIndex];


        if (!image) return;


        if (
            canvasWidth <= 0 ||
            canvasHeight <= 0
        ) {

            return;

        }


        const imageRatio =
            image.naturalWidth /
            image.naturalHeight;


        const canvasRatio =
            canvasWidth /
            canvasHeight;


        let drawWidth;
        let drawHeight;

        let offsetX;
        let offsetY;


        /*
            COVER behavior
        */

        if (
            imageRatio >
            canvasRatio
        ) {

            drawHeight =
                canvasHeight;

            drawWidth =
                drawHeight *
                imageRatio;

            offsetX =
                (
                    canvasWidth -
                    drawWidth
                ) / 2;

            offsetY = 0;

        } else {

            drawWidth =
                canvasWidth;

            drawHeight =
                drawWidth /
                imageRatio;

            offsetX = 0;

            offsetY =
                (
                    canvasHeight -
                    drawHeight
                ) / 2;

        }


        /*
            Clear canvas
        */

        ctx.clearRect(
            0,
            0,
            canvasWidth,
            canvasHeight
        );


        /*
            Draw frame
        */

        ctx.drawImage(
            image,
            offsetX,
            offsetY,
            drawWidth,
            drawHeight
        );

    }


    /* =====================================================
       GSAP FRAME RENDERING
    ===================================================== */

    function renderFrame() {

        const frame =
            Math.round(
                sequenceState.frame
            );


        if (!images[frame]) return;


        drawFrame(frame);

    }


    /* =====================================================
       SCROLL ANIMATION
    ===================================================== */

    function createScrollAnimation() {

        ScrollTrigger.getAll().forEach(trigger => {
            trigger.kill();
        });

        /*
        =====================================================
        RESET INITIAL STATE
        =====================================================
        */

        sequenceState.frame = 0;

        drawFrame(0);

        gsap.set(canvas, {
            opacity: 0
        });

        gsap.set(heroContent, {
            opacity: 1,
            y: 0
        });
        heroContent.style.pointerEvents = "auto";

        gsap.set(navbar, {
            opacity: 1
        });
        navbar.style.pointerEvents = "auto";

        gsap.set(heroBottom, {
            opacity: 1
        });
        heroBottom.style.pointerEvents = "auto";

        gsap.set(overlay, {
            opacity: 1
        });


        /*
        =====================================================
        SCROLLTRIGGER
        =====================================================
        */

        ScrollTrigger.create({

            trigger: hero,

            start: "top top",

            end: "bottom bottom",

            scrub: isMobile ? 0.6 : 1.5,

            invalidateOnRefresh: true,

            onUpdate: self => {

                const progress = self.progress;


                /*
                =============================================
                HERO CONTENT
                =============================================
                */

                const contentProgress =
                    gsap.utils.clamp(
                        0,
                        1,
                        progress / 0.15
                    );


                heroContent.style.opacity =
                    1 - contentProgress;

                heroContent.style.pointerEvents =
                    contentProgress >= 1
                        ? "none"
                        : "auto";


                heroContent.style.transform =
                    `translate3d(
                    0,
                    ${contentProgress * -30}px,
                    0
                )`;


                /*
                =============================================
                NAVBAR
                =============================================
                */

                const navProgress =
                    gsap.utils.clamp(
                        0,
                        1,
                        (progress - 0.04) / 0.12
                    );


                navbar.style.opacity =
                    1 - navProgress;

                navbar.style.pointerEvents =
                    navProgress >= 1
                        ? "none"
                        : "auto";


                /*
                =============================================
                BOTTOM INDICATOR
                =============================================
                */

                const bottomProgress =
                    gsap.utils.clamp(
                        0,
                        1,
                        (progress - 0.02) / 0.10
                    );


                heroBottom.style.opacity =
                    1 - bottomProgress;

                heroBottom.style.pointerEvents =
                    bottomProgress >= 1
                        ? "none"
                        : "auto";


                /*
                =============================================
                CANVAS FADE
                =============================================
                */

                const sequenceOpacity =
                    gsap.utils.clamp(
                        0,
                        1,
                        (progress - 0.08) / 0.10
                    );


                canvas.style.opacity =
                    sequenceOpacity;


                /*
                =============================================
                OVERLAY
                =============================================
                */

                overlay.style.opacity =
                    1 -
                    sequenceOpacity * 0.65;


                /*
                =============================================
                FRAME
                =============================================
                */

                const sequenceProgress =
                    gsap.utils.clamp(
                        0,
                        1,
                        (progress - 0.08) /
                        0.92
                    );


                const frame =
                    Math.round(
                        sequenceProgress *
                        (FRAME_COUNT - 1)
                    );


                /*
                    Only redraw if the frame
                    actually changed.
                */

                if (
                    frame !== sequenceState.frame &&
                    images[frame]
                ) {

                    sequenceState.frame =
                        frame;

                    drawFrame(frame);

                }

            }

        });


        /*
        =====================================================
        REFRESH
        =====================================================
        */

        ScrollTrigger.refresh();

    }


    /* =====================================================
       RESIZE
    ===================================================== */

    let resizeTimer;

    let lastWidth = window.innerWidth;

    window.addEventListener(
        "resize",
        () => {

            clearTimeout(resizeTimer);

            resizeTimer = setTimeout(() => {

                const currentWidth = window.innerWidth;

                /*
                    Only perform a full resize when the
                    actual viewport width changes.
    
                    This prevents mobile browser UI
                    height changes from constantly
                    refreshing ScrollTrigger.
                */

                if (currentWidth !== lastWidth) {

                    lastWidth = currentWidth;

                    setResponsiveHeroHeight();

                    resizeCanvas();

                    ScrollTrigger.refresh();

                }

            }, 150);

        }
    );


    /* =====================================================
       MOBILE OPTIMIZATION
    ===================================================== */

    /*
        ScrollTrigger automatically handles
        touch scrolling.

        We only adjust the hero scroll distance
        for smaller screens.
    */

    function setResponsiveHeroHeight() {

        if (
            window.matchMedia("(max-width: 768px)").matches
        ) {

            hero.style.height =
                "500vh";

        } else {

            hero.style.height =
                "650vh";

        }

    }


    setResponsiveHeroHeight();


    window.addEventListener(
        "resize",
        () => {

            setResponsiveHeroHeight();

        }
    );


    /* =====================================================
       INITIAL STATE
    ===================================================== */

    /*
        IMPORTANT:

        Before the sequence loads, the user sees
        hero.jpg from CSS.

        Content is fully visible.
    */

    gsap.set(
        canvas,
        {
            opacity: 0
        }
    );


    gsap.set(
        heroContent,
        {
            opacity: 1,
            y: 0
        }
    );


    gsap.set(
        navbar,
        {
            opacity: 1
        }
    );


    gsap.set(
        heroBottom,
        {
            opacity: 1
        }
    );


    gsap.set(
        overlay,
        {
            opacity: 1
        }
    );


    /* =====================================================
       START
    ===================================================== */

    loadSequence();

});