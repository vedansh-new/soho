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

    const loader = document.getElementById("loader");
    const loaderPercentage =
        document.getElementById("loader-percentage");

    const loaderProgressBar =
        document.getElementById("loader-progress-bar");

    const loaderEnter =
        document.getElementById("loader-enter");

    let heroScrollTrigger = null;

    let heroCompleted = false;

    const heroVideo =
        document.getElementById("hero-video");

    /*
        Lock scrolling while loader is visible.
    */

    if (loader) {
        document.body.style.overflow = "hidden";
    }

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
    LOADER PROGRESS
    ===================================================== */

    let loadedFrames = 0;


    function updateLoaderProgress() {

        const progress =
            Math.round(
                (loadedFrames / FRAME_COUNT) * 100
            );


        if (loaderPercentage) {

            loaderPercentage.textContent =
                `${progress}%`;

        }


        if (loaderProgressBar) {

            loaderProgressBar.style.width =
                `${progress}%`;

        }

    }

    /* =====================================================
       LOAD FRAME
    ===================================================== */

    function loadFrame(index) {

        return new Promise((resolve) => {

            const image = new Image();

            image.onload = () => {

                images[index] = image;

                loadedFrames++;

                updateLoaderProgress();

                resolve(image);

            };

            image.onerror = () => {

                console.warn(
                    `Could not load frame ${index + 1}`
                );

                loadedFrames++;

                updateLoaderProgress();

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


        loadedFrames = 0;

        updateLoaderProgress();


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


        /*
            Prepare canvas.
        */

        resizeCanvas();


        /*
            Draw first frame.
        */

        sequenceState.frame = 0;

        drawFrame(0);


        /*
            Prepare ScrollTrigger.
        */

        createScrollAnimation();


        /*
            Make sure progress says 100%.
        */

        loadedFrames = FRAME_COUNT;

        updateLoaderProgress();


        /*
            Show Enter Experience button.
        */

        if (loader) {

            loader.classList.add("is-ready");

        }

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

    function completeHero() {

        if (heroCompleted) {
            return;
        }

        heroCompleted = true;

        console.log(
            "Hero completed — switching to background video."
        );

        /*
        =============================================
        SHOW VIDEO BACKGROUND
        =============================================
        */

        hero.classList.add("hero-completed");

        /*
        =============================================
        HIDE IMAGE SEQUENCE
        =============================================
        */

        gsap.set(canvas, {
            opacity: 0
        });

        /*
        =============================================
        PLAY VIDEO
        =============================================
        */

        if (heroVideo) {

            heroVideo.currentTime = 0;

            heroVideo.muted = true;

            heroVideo.playsInline = true;

            heroVideo.play().catch(error => {

                console.warn(
                    "Hero video could not autoplay:",
                    error
                );

            });

        }

    }

    function createScrollAnimation() {

        if (heroCompleted) {
            return;
        }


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

        heroScrollTrigger = ScrollTrigger.create({

            trigger: hero,

            start: "top top",

            end: "bottom bottom",

            scrub: isMobile ? 0.6 : 1.5,

            invalidateOnRefresh: true,

            onLeave: () => {
                completeHero();
            },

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

                if (progress >= 0.9999) {

                    sequenceState.frame =
                        FRAME_COUNT - 1;

                    drawFrame(
                        FRAME_COUNT - 1
                    );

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

    /* =====================================================
    ENTER EXPERIENCE
    ===================================================== */

    if (loaderEnter) {

        loaderEnter.addEventListener(
            "click",
            () => {

                if (!loader) return;


                /*
                    Prevent multiple clicks.
                */

                loaderEnter.style.pointerEvents = "none";

                document.body.style.overflow = "";


                /*
                    Hide loader.
                */

                loader.classList.add(
                    "is-hidden"
                );


                /*
                    Make sure the page starts
                    at the top.
                */

                window.scrollTo({
                    top: 0,
                    behavior: "instant"
                });


                /*
                    Refresh ScrollTrigger after
                    the loader disappears.
                */

                setTimeout(() => {

                    ScrollTrigger.refresh();

                }, 850);

            }
        );

    }

    loadSequence();

});


/* =====================================================
   AMENITIES — GSAP SCROLLTRIGGER
===================================================== */
/* =====================================================
   AMENITIES — GSAP SCROLLTRIGGER
===================================================== */

const amenitiesSection =
    document.querySelector(".amenities");

const amenitiesSticky =
    document.querySelector(".amenities-sticky");

const amenityImages =
    document.querySelectorAll(".amenity-image");

const amenityItems =
    document.querySelectorAll(".amenity-item");

const progressFill =
    document.querySelector(".amenities-progress-fill");

const progressCount =
    document.querySelector(".amenities-progress-count");


let amenitiesScrollTrigger = null;
let amenitiesCurrentIndex = 0;


if (
    amenitiesSection &&
    amenitiesSticky &&
    amenityImages.length &&
    amenityItems.length
) {

    const totalAmenities =
        amenityItems.length;


    /* =================================================
       INITIAL STATE
    ================================================= */

    gsap.set(amenityImages, {
        opacity: 0,
        scale: 1.05
    });


    gsap.set(amenityImages[0], {
        opacity: 1,
        scale: 1
    });


    amenityItems.forEach((item, index) => {

        item.classList.toggle(
            "active",
            index === 0
        );

    });


    /* =================================================
       CHANGE AMENITY
    ================================================= */

    function showAmenity(index) {

        index = Math.max(
            0,
            Math.min(
                index,
                totalAmenities - 1
            )
        );


        if (index === amenitiesCurrentIndex) {
            return;
        }


        const previousIndex =
            amenitiesCurrentIndex;


        amenitiesCurrentIndex =
            index;


        /* ---------------------------------------------
           IMAGE OUT
        --------------------------------------------- */

        gsap.to(
            amenityImages[previousIndex],
            {
                opacity: 0,
                scale: 1.05,
                duration: 0.45,
                ease: "power2.out",
                overwrite: true
            }
        );


        /* ---------------------------------------------
           IMAGE IN
        --------------------------------------------- */

        gsap.fromTo(
            amenityImages[index],
            {
                opacity: 0,
                scale: 1.05
            },
            {
                opacity: 1,
                scale: 1,
                duration: 0.7,
                ease: "power2.out",
                overwrite: true
            }
        );


        /* ---------------------------------------------
           ACTIVE TEXT
        --------------------------------------------- */

        amenityItems.forEach(
            (item, itemIndex) => {

                item.classList.toggle(
                    "active",
                    itemIndex === index
                );

            }
        );


        /* ---------------------------------------------
           COUNTER
        --------------------------------------------- */

        if (progressCount) {

            progressCount.textContent =
                `${String(index + 1).padStart(2, "0")} / ${String(totalAmenities).padStart(2, "0")}`;

        }


        /* ---------------------------------------------
           PROGRESS BAR
        --------------------------------------------- */

        if (progressFill) {

            gsap.to(
                progressFill,
                {
                    width:
                        `${((index + 1) / totalAmenities) * 100}%`,
                    duration: 0.4,
                    ease: "power2.out",
                    overwrite: true
                }
            );

        }

    }


    /* =================================================
       CREATE DESKTOP EXPERIENCE
    ================================================= */



    function createAmenitiesScroll() {

        /*
            Destroy ONLY the Amenities trigger.
        */

        if (amenitiesScrollTrigger) {

            amenitiesScrollTrigger.kill();

            amenitiesScrollTrigger = null;

        }


        /*
            Reset state.
        */

        amenitiesCurrentIndex = 0;


        gsap.set(amenityImages, {
            opacity: 0,
            scale: 1.05
        });


        gsap.set(amenityImages[0], {
            opacity: 1,
            scale: 1
        });


        amenityItems.forEach(
            (item, index) => {

                item.classList.toggle(
                    "active",
                    index === 0
                );

            }
        );


        if (progressCount) {

            progressCount.textContent =
                `01 / ${String(totalAmenities).padStart(2, "0")}`;

        }


        if (progressFill) {

            gsap.set(
                progressFill,
                {
                    width:
                        `${100 / totalAmenities}%`
                }
            );

        }


        /*
        =================================================
            DESKTOP
        =================================================
        */

        if (window.innerWidth > 700) {

            amenitiesScrollTrigger =
                ScrollTrigger.create({

                    trigger: amenitiesSection,

                    start: "top top",

                    end: () =>
                        `+=${window.innerHeight * 4}`,

                    pin: amenitiesSticky,

                    scrub: 1.2,

                    anticipatePin: 1,

                    invalidateOnRefresh: true,

                    onUpdate: self => {

                        const progress =
                            self.progress;

                        const index =
                            Math.min(
                                Math.floor(
                                    progress *
                                    (totalAmenities - 0.001)
                                ),
                                totalAmenities - 1
                            );

                        showAmenity(index);

                    }

                });

        }

    }


    /* =================================================
       MOBILE
    ================================================= */

    function createAmenitiesMobile() {



        if (window.innerWidth > 768) {
            return;
        }


        amenitiesScrollTrigger =
            ScrollTrigger.create({

                trigger: amenitiesSection,

                start: "top top",

                end: "bottom bottom",

                scrub: 1,

                invalidateOnRefresh: true,

                onLeave: () => {
                    completeAmenities();
                },

                onUpdate: self => {

                    const progress =
                        self.progress;


                    const index =
                        Math.min(
                            Math.floor(
                                progress *
                                totalAmenities
                            ),
                            totalAmenities - 1
                        );


                    showAmenity(index);

                }

            });

    }

    /* =================================================
       INITIALIZE
    ================================================= */

    createAmenitiesScroll();

    createAmenitiesMobile();


    /* =================================================
       RESPONSIVE REFRESH
    ================================================= */

    let amenitiesResizeTimer;


    window.addEventListener(
        "resize",
        () => {

            clearTimeout(
                amenitiesResizeTimer
            );


            amenitiesResizeTimer =
                setTimeout(() => {

                    /*
                        Kill only our mobile triggers.
                        Rebuild everything cleanly.
                    */

                    ScrollTrigger.getAll()
                        .forEach(trigger => {

                            if (
                                trigger.trigger &&
                                (
                                    trigger.trigger
                                        .classList
                                        .contains(
                                            "amenity-item"
                                        )
                                )
                            ) {

                                trigger.kill();

                            }

                        });


                    createAmenitiesScroll();

                    createAmenitiesMobile();

                    ScrollTrigger.refresh();

                }, 200);

        }
    );

}