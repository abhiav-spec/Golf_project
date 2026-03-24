import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";

gsap.registerPlugin(ScrollTrigger);

function App() {
  useEffect(() => {
    const heroCanvas = document.querySelector("#hero-canvas");

    let scene;
    let camera;
    let renderer;
    let orb;
    let core;
    let particles;
    let animationFrameId;
    let targetX = 0;
    let targetY = 0;

    if (heroCanvas) {
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(
        45,
        heroCanvas.clientWidth / heroCanvas.clientHeight,
        0.1,
        100
      );
      camera.position.set(0, 0, 12);

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(heroCanvas.clientWidth, heroCanvas.clientHeight);
      heroCanvas.appendChild(renderer.domElement);

      const ambient = new THREE.AmbientLight(0xffffff, 0.7);
      const directional = new THREE.DirectionalLight(0x95c11e, 1.15);
      directional.position.set(2, 3, 4);
      const rim = new THREE.PointLight(0x119f3a, 1.8, 100, 2);
      rim.position.set(-5, -2, 6);
      scene.add(ambient, directional, rim);

      orb = new THREE.Mesh(
        new THREE.IcosahedronGeometry(3.15, 1),
        new THREE.MeshStandardMaterial({
          color: 0x95c11e,
          metalness: 0.35,
          roughness: 0.2,
          transparent: true,
          opacity: 0.2,
          wireframe: true,
        })
      );

      core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.35, 4),
        new THREE.MeshPhysicalMaterial({
          color: 0xd4ff69,
          emissive: 0x2a4a0f,
          emissiveIntensity: 0.6,
          roughness: 0.2,
          metalness: 0.5,
          transparent: true,
          opacity: 0.8,
          clearcoat: 0.9,
          clearcoatRoughness: 0.25,
        })
      );

      const starGeometry = new THREE.BufferGeometry();
      const starCount = 900;
      const positions = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 42;
        positions[i + 1] = (Math.random() - 0.5) * 26;
        positions[i + 2] = (Math.random() - 0.5) * 36;
      }
      starGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      particles = new THREE.Points(
        starGeometry,
        new THREE.PointsMaterial({
          color: 0xffffff,
          size: 0.03,
          transparent: true,
          opacity: 0.65,
        })
      );

      scene.add(orb, core, particles);

      gsap.to(orb.rotation, {
        y: Math.PI * 2,
        duration: 24,
        repeat: -1,
        ease: "none",
      });

      gsap.to(core.rotation, {
        y: -Math.PI * 2,
        x: Math.PI * 2,
        duration: 20,
        repeat: -1,
        ease: "none",
      });

      const renderLoop = () => {
        if (!renderer || !camera || !orb || !core || !particles) {
          return;
        }

        orb.rotation.x += 0.001;
        core.rotation.z += 0.003;
        particles.rotation.y += 0.00035;
        particles.rotation.x += 0.00012;

        camera.position.x += (targetX - camera.position.x) * 0.03;
        camera.position.y += (targetY - camera.position.y) * 0.03;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
        animationFrameId = window.requestAnimationFrame(renderLoop);
      };

      renderLoop();
    }

    const cursor = document.querySelector("#cursor");
    const blur = document.querySelector("#cursor-blur");

    const handleMouseMove = (event) => {
      if (!cursor || !blur) {
        return;
      }
      cursor.style.left = event.x + "px";
      cursor.style.top = event.y + "px";
      blur.style.left = event.x - 250 + "px";
      blur.style.top = event.y - 250 + "px";

      targetX = ((event.clientX / window.innerWidth) * 2 - 1) * 0.95;
      targetY = (1 - (event.clientY / window.innerHeight) * 2) * 0.65;
    };

    document.addEventListener("mousemove", handleMouseMove);

    const navItems = document.querySelectorAll("#nav h4");
    const enterHandlers = [];
    const leaveHandlers = [];

    navItems.forEach((item) => {
      const handleEnter = () => {
        if (!cursor) {
          return;
        }
        cursor.style.scale = 3;
        cursor.style.border = "1px solid #fff";
        cursor.style.backgroundColor = "transparent";
      };

      const handleLeave = () => {
        if (!cursor) {
          return;
        }
        cursor.style.scale = 1;
        cursor.style.border = "0px solid #95C11E";
        cursor.style.backgroundColor = "#95C11E";
      };

      enterHandlers.push(handleEnter);
      leaveHandlers.push(handleLeave);
      item.addEventListener("mouseenter", handleEnter);
      item.addEventListener("mouseleave", handleLeave);
    });

    const heroTimeline = gsap.timeline();
    heroTimeline
      .from("#nav", {
        y: -90,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
      })
      .from(
        "#page1 h1",
        {
          y: 120,
          opacity: 0,
          duration: 1,
          ease: "power4.out",
        },
        "-=0.45"
      )
      .from(
        "#page1 h2",
        {
          y: 40,
          opacity: 0,
          duration: 0.7,
          ease: "power2.out",
        },
        "-=0.55"
      )
      .from(
        "#page1 p",
        {
          y: 24,
          opacity: 0,
          duration: 0.7,
          ease: "power2.out",
        },
        "-=0.45"
      )
      .from(
        "#page1 #arrow",
        {
          scale: 0.75,
          opacity: 0,
          duration: 0.65,
          ease: "back.out(1.4)",
        },
        "-=0.35"
      );

    gsap.to("#nav", {
      backgroundColor: "#000",
      duration: 0.5,
      height: "110px",
      scrollTrigger: {
        trigger: "#nav",
        scroller: "body",
        start: "top -10%",
        end: "top -11%",
        scrub: 1,
      },
    });

    gsap.to("#main", {
      backgroundColor: "#000",
      scrollTrigger: {
        trigger: "#main",
        scroller: "body",
        start: "top -25%",
        end: "top -70%",
        scrub: 2,
      },
    });

    gsap.from("#about-us img,#about-us-in", {
      y: 90,
      opacity: 0,
      duration: 1,
      scrollTrigger: {
        trigger: "#about-us",
        scroller: "body",
        start: "top 70%",
        end: "top 65%",
        scrub: 1,
      },
    });

    gsap.from(".card", {
      scale: 0.8,
      duration: 1,
      stagger: 0.1,
      scrollTrigger: {
        trigger: ".card",
        scroller: "body",
        start: "top 70%",
        end: "top 65%",
        scrub: 1,
      },
    });

    gsap.from("#colon1", {
      y: -70,
      x: -70,
      scrollTrigger: {
        trigger: "#colon1",
        scroller: "body",
        start: "top 55%",
        end: "top 45%",
        scrub: 4,
      },
    });

    gsap.from("#colon2", {
      y: 70,
      x: 70,
      scrollTrigger: {
        trigger: "#colon1",
        scroller: "body",
        start: "top 55%",
        end: "top 45%",
        scrub: 4,
      },
    });

    gsap.from("#page4 h1", {
      y: 50,
      scrollTrigger: {
        trigger: "#page4 h1",
        scroller: "body",
        start: "top 75%",
        end: "top 70%",
        scrub: 3,
      },
    });

    const handleResize = () => {
      if (!heroCanvas || !renderer || !camera) {
        return;
      }

      const width = heroCanvas.clientWidth;
      const height = heroCanvas.clientHeight;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    window.addEventListener("resize", handleResize);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      navItems.forEach((item, index) => {
        item.removeEventListener("mouseenter", enterHandlers[index]);
        item.removeEventListener("mouseleave", leaveHandlers[index]);
      });
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
      if (orb) {
        orb.geometry.dispose();
        orb.material.dispose();
      }
      if (core) {
        core.geometry.dispose();
        core.material.dispose();
      }
      if (particles) {
        particles.geometry.dispose();
        particles.material.dispose();
      }
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement?.parentNode === heroCanvas) {
          heroCanvas.removeChild(renderer.domElement);
        }
      }
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);

  return (
    <>
      <div id="nav">
        <img
          src="https://eiwgew27fhz.exactdn.com/wp-content/uploads/2023/02/logo-white.svg"
          alt="Sidcup Family Golf"
        />
        <h4>TOPTRACER RANGE</h4>
        <h4>Golf Lessons</h4>
        <h4>Adventure Golf</h4>
        <h4>coffee shop</h4>
        <h4>leagues</h4>
      </div>
      <div id="cursor"></div>
      <div id="cursor-blur"></div>

      <video autoPlay loop muted playsInline src="/Assests/hero.mp4"></video>
      <div id="hero-canvas" aria-hidden="true"></div>
      <div id="hero-overlay" aria-hidden="true"></div>

      <div id="main">
        <div id="page1">
          <h1>EAT. DRINK. PLAY.</h1>
          <h2>WELCOME TO SIDCUP FAMILY GOLF!</h2>
          <p>
            Sidcup Family Golf is a multipurpose golf facility located in Sidcup,
            South East London. Passionate about technology, player development
            and making golf fun and accessible to everyone.
          </p>
          <div id="arrow">
            <i className="ri-arrow-down-line"></i>
          </div>
        </div>
        <div id="page2">
          <div id="scroller">
            <div id="scroller-in">
              <h4>TOPTRACER RANGE</h4>
              <h4>GOLF LESSONS</h4>
              <h4>ADVENTURE GOLF</h4>
              <h4>COFFEE SHOP</h4>
              <h4>LEAGUES</h4>
            </div>
            <div id="scroller-in">
              <h4>TOPTRACER RANGE</h4>
              <h4>GOLF LESSONS</h4>
              <h4>ADVENTURE GOLF</h4>
              <h4>COFFEE SHOP</h4>
              <h4>LEAGUES</h4>
            </div>
          </div>
          <div id="about-us">
            <img
              src="/Assests/page2-left.avif"
              alt="About Sidcup Family Golf"
            />
            <div id="about-us-in">
              <h3>ABOUT US</h3>
              <p>
                Home to a 46-bay, multi-tier, floodlit driving range, powered by
                Toptracer Range technology. Complimented by a practice green and
                bunker, coffee shop and American Golf Store. There truly is
                something for everyone as we also boast two outdoor 18-hole
                dinosaur themed crazy golf courses.
              </p>
            </div>
            <img
              src="/Assests/page2-right.avif"
              alt="Golf activities"
            />
          </div>
          <div id="cards-container">
            <div className="card" id="card1">
              <div className="overlay">
                <h4>TopRacer Range</h4>
                <p>
                  Lorem ipsum dolor sit, amet consectetur adipisicing elit.
                  Nulla quam molestias magni cupiditate architecto et enim quas
                  facere ipsum tempora?
                </p>
              </div>
            </div>
            <div className="card" id="card2">
              <div className="overlay">
                <h4>Adventure Golf</h4>
                <p>
                  Lorem ipsum dolor sit, amet consectetur adipisicing elit.
                  Nulla quam molestias magni cupiditate architecto et enim quas
                  facere ipsum tempora?
                </p>
              </div>
            </div>
            <div className="card" id="card3">
              <div className="overlay">
                <h4>Golf Lessons</h4>
                <p>
                  Lorem ipsum dolor sit, amet consectetur adipisicing elit.
                  Nulla quam molestias magni cupiditate architecto et enim quas
                  facere ipsum tempora?
                </p>
              </div>
            </div>
          </div>
          <div id="green-div">
            <img
              src="https://eiwgew27fhz.exactdn.com/wp-content/themes/puttosaurus/img/dots-side.svg"
              alt="Decorative dots"
            />
            <h4>SIGN UP FOR SIDCUP NEWS AND SPECIAL OFFERS STRAIGHT TO YOUR INBOX</h4>
            <img
              src="https://eiwgew27fhz.exactdn.com/wp-content/themes/puttosaurus/img/dots-side.svg"
              alt="Decorative dots"
            />
          </div>
        </div>
        <div id="page3">
          <p>
            Excellent couple of hours, relax and enjoy in the fun. Staff were
            accommodating, friendly and very helpful. Cafe on site for
            refreshments etc. Will keep children enterntained during the
            holidays. Worth a visit if you haven&apos;t been.
          </p>
          <img
            id="colon1"
            src="https://eiwgew27fhz.exactdn.com/wp-content/themes/puttosaurus/img/quote-left.svg"
            alt="Left quote"
          />
          <img
            id="colon2"
            src="https://eiwgew27fhz.exactdn.com/wp-content/themes/puttosaurus/img/quote-right.svg"
            alt="Right quote"
          />
        </div>
        <div id="page4">
          <h1>WHAT ARE YOU WAITING FOR?</h1>
          <div className="elem">
            <h2>TOPTRACER RANGE</h2>
            <img
              src="https://eiwgew27fhz.exactdn.com/wp-content/uploads/2023/02/page-toptracer-1024x683.jpg?strip=all&lossy=1&sharp=1&ssl=1"
              alt="Toptracer range"
            />
          </div>
          <div className="elem">
            <h2>TOPTRACER RANGE</h2>
            <img
              src="https://eiwgew27fhz.exactdn.com/wp-content/uploads/2023/02/page-lessons-1024x683.jpg?strip=all&lossy=1&sharp=1&ssl=1"
              alt="Lessons"
            />
          </div>
          <div className="elem">
            <h2>TOPTRACER RANGE</h2>
            <img
              src="https://eiwgew27fhz.exactdn.com/wp-content/uploads/2023/02/page-ag-1024x682.jpg?strip=all&lossy=1&sharp=1&ssl=1"
              alt="Adventure golf"
            />
          </div>
        </div>
        <div id="footer">
          <img
            src="https://eiwgew27fhz.exactdn.com/wp-content/themes/puttosaurus/img/dots-footer.svg"
            alt="Decorative dots"
          />
          <div id="f1">
            <img
              src="https://eiwgew27fhz.exactdn.com/wp-content/uploads/2023/02/logo-white.svg"
              alt="Sidcup logo"
            />
          </div>
          <div id="f2">
            <h3>TOPTRACER Ranges</h3>
            <h3>Golf Lessons</h3>
            <h3>Adventure Golf</h3>
          </div>
          <div id="f3">
            <h3>coffee shop</h3>
            <h3>LEAGUES</h3>
            <h3>Contact us</h3>
          </div>
          <div id="f4">
            <h4>
              A20, SIDCUP BYPASS <br />
              CHISLEHURST <br />
              KENT <br />
              BR7 6RP <br />
              TEL: 0208 309 0181 <br />
              GET DIRECTIONS <br />
            </h4>
          </div>
        </div>
      </div>
    </>
  );
}

export default App;
