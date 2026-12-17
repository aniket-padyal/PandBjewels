// "use client" = this component runs in the browser.
// Needed because GSAP animates real DOM elements and uses `window`,
// which do not exist on the server.
"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";

import Navbar from "@/components/common/Navbar";
import Preloader from "@/components/common/Preloader";

// Hero images live in public/hero/, so they load by plain URL
const img1 = "/hero/img-1.webp";
const img2 = "/hero/img-2.webp";
const img3 = "/hero/img-3.webp";
const img4 = "/hero/img-4.webp";
const img5 = "/hero/img-5.webp";

gsap.registerPlugin(CustomEase);

// Has the intro (loader + photo animation) already played in this visit?
// This variable lives outside the component, so it keeps its value while the
// visitor moves between pages, and resets on a refresh or when the site is opened again.
let hasPlayedIntro = false;

function Hero() {
  const heroRef = useRef<HTMLDivElement>(null);

  // useLayoutEffect (not useEffect) runs BEFORE the browser draws the page.
  // When we skip the intro, the hero is already in its final state on the
  // first frame, so the black loader never flashes.
  useLayoutEffect(() => {
    // gsap.context does two things:
    // 1. Class selectors like ".preloader" only search inside heroRef (this component).
    // 2. ctx.revert() in the cleanup undoes every animation AND every gsap.set,
    //    so nothing is left half-animated if the component re-mounts.
    const ctx = gsap.context(() => {
      gsap.config({
        force3D: true,
      });

      CustomEase.create("hop", "0.9, 0, 0.1, 1");
      CustomEase.create("glide", "0.65, 0, 0.35, 1");

      const vw = window.innerWidth;

      // toArray needs the scope passed in directly (heroRef)
      const introImages = gsap.utils.toArray<HTMLElement>(
        ".intro-img",
        heroRef.current,
      );

      const introImgScale = 0.2;
      const introImgGap = 40;
      const totalOffset = vw * introImgScale + introImgGap;

      const introImgRotations = [-15, 5, -7.5, 10, -2.5];

      const introImgScaleWidth = vw * introImgScale;
      const introImgRowWidth = introImgScaleWidth * 5 + introImgGap * 4;

      const introImgCenteredX = (vw - introImgRowWidth) / 2;
      const introImgOffScreenX = introImgCenteredX - vw * 1.3;

      const leftImgs = [introImages[0], introImages[1]];
      const rightImgs = [introImages[3], introImages[4]];

      introImages.forEach((img, i) => {
        const centeredX =
          introImgCenteredX + i * totalOffset + introImgScaleWidth / 2 - vw / 2;

        const offscreenX =
          introImgOffScreenX + i * totalOffset + introImgScaleWidth / 2 - vw / 2;

        gsap.set(img, {
          scale: introImgScale,
          x: offscreenX,
          rotation: introImgRotations[i],
          borderRadius: "2.5rem",
        });

        // dataset values are always text, so store the number as a string
        img.dataset.centeredX = String(centeredX);
      });

      const tl = gsap.timeline({
        delay: 1,
        // Remember only once the intro has FINISHED. (In `npm run dev`, React runs
        // this effect twice on purpose; marking it at the start would skip the intro.)
        onComplete: () => {
          hasPlayedIntro = true;
        },
      });

      gsap.set(".hero-title", {
        opacity: 0,
        y: 60,
      });

      tl.to(".preloader", {
        scaleX: 1,
        duration: 1,
        ease: "glide",
        onComplete: () => {
          gsap.set(".preloader", {
            transformOrigin: "right",
          });
        },
      });

      tl.to(".preloader", {
        scaleX: 0,
        duration: 1,
        ease: "hop",
      });

      tl.to(
        ".preloader-overlay",
        {
          yPercent: -100,
          duration: 1.25,
          ease: "hop",
        },
        "<0.8",
      );

      introImages.forEach((img) => {
        tl.to(
          img,
          {
            x: parseFloat(img.dataset.centeredX ?? "0"),
            duration: 1.5,
            ease: "glide",
          },
          "<0.25",
        );
      });

      tl.to(
        leftImgs,
        {
          x: "-100vw",
          scale: 0.8,
          autoAlpha: 0.5,
          duration: 1.5,
          ease: "glide",
        },
        "spread",
      );

      tl.to(
        rightImgs,
        {
          x: "100vw",
          scale: 0.8,
          autoAlpha: 0.5,
          duration: 1.5,
          ease: "glide",
        },
        "spread",
      );

      tl.to(
        ".hero-img",
        {
          scale: 1,
          x: 0,
          rotation: 0,
          borderRadius: 0,
          duration: 1.5,
          ease: "glide",
        },
        "<",
      );

      tl.to(".hero-title", {
        opacity: 1,
        y: 0,
        duration: 1.5,
        ease: "power3.out",
      });

      // Coming back from another page: jump straight to the last frame
      // (loader gone, big hero photo, title visible), no animation.
      if (hasPlayedIntro) {
        tl.progress(1);
      }
    }, heroRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <div ref={heroRef}>
      <Preloader />
      <Navbar />

      <section className="relative w-full h-dvh overflow-hidden bg-[#E8E2D0] text-[#f1e421]    ">
        {/* next/image sends each screen a photo of the right size (much smaller
            files on phones). alt="": the photos are decoration, the title
            below says what the page is about. GSAP animates the .intro-img
            boxes, not the photos, so the animation is unchanged.
            All five are visible in the intro, so they load straight away
            (loading="eager"); the big final photo loads first (preload). */}
        <div className="intro-img">
          <Image src={img1} alt="" fill sizes="100vw" loading="eager" />
        </div>

        <div className="intro-img">
          <Image src={img2} alt="" fill sizes="100vw" loading="eager" />
        </div>

        <div className="intro-img hero-img">
          <Image src={img3} alt="" fill sizes="100vw" preload />
        </div>

        <div className="intro-img">
          <Image src={img4} alt="" fill sizes="100vw" loading="eager" />
        </div>

        <div className="intro-img">
          <Image src={img5} alt="" fill sizes="100vw" loading="eager" />
        </div>

        <div className="hero-content absolute top-0 left-0 w-full h-screen py-[15svh] px-8 flex flex-col justify-between z-2  ">
          <div className="hero-header h-svh flex items-center justify-center  ">
            <h1 className="hero-title text-3xl sm:text-4xl ">
              Elegance you can trust, quality you can feel.
            </h1>
          </div>

          {/* <div className="hero-social hidden sm:block  ">
            <p className="text-lg font-bold">Say Hello</p>
            <a href="#">aniexport&import@gmail.com</a>
          </div> */}
        </div>
      </section>
    </div>
  );
}

export default Hero;
