const fs=require('node:fs/promises');
const path=require('node:path');
const root=path.join(__dirname,'..');
const copies=[
  ['node_modules/gsap/dist/gsap.min.js','assets/vendor/gsap/gsap.min.js'],
  ['node_modules/gsap/dist/ScrollTrigger.min.js','assets/vendor/gsap/ScrollTrigger.min.js'],
  ['node_modules/lenis/dist/lenis.mjs','assets/vendor/lenis/lenis.mjs'],
  ['node_modules/three/build/three.module.js','assets/vendor/three/three.module.js'],
  ['node_modules/three/build/three.core.js','assets/vendor/three/three.core.js'],
  ['node_modules/swiper/swiper.mjs','assets/vendor/swiper/swiper.mjs'],
  ['node_modules/swiper/swiper-bundle.mjs','assets/vendor/swiper/swiper-bundle.mjs'],
  ['node_modules/swiper/shared/swiper-core.mjs','assets/vendor/swiper/shared/swiper-core.mjs'],
  ['node_modules/swiper/shared/utils.mjs','assets/vendor/swiper/shared/utils.mjs'],
  ...['classes-to-selector','create-element-if-not-defined','create-shadow','effect-init','effect-target','effect-virtual-transition-end','get-element-params','update-on-virtual-data','update-swiper'].map(name=>[`node_modules/swiper/shared/${name}.mjs`,`assets/vendor/swiper/shared/${name}.mjs`]),
  ...['virtual','keyboard','mousewheel','navigation','pagination','scrollbar','parallax','zoom','controller','a11y','history','hash-navigation','autoplay','thumbs','free-mode','grid','manipulation','effect-fade','effect-cube','effect-flip','effect-coverflow','effect-creative','effect-cards'].map(name=>[`node_modules/swiper/modules/${name}.mjs`,`assets/vendor/swiper/modules/${name}.mjs`]),
  ['node_modules/swiper/swiper.css','assets/vendor/swiper/swiper.css']
];
(async()=>{for(const [from,to] of copies){const source=path.join(root,from),target=path.join(root,to);await fs.mkdir(path.dirname(target),{recursive:true});await fs.copyFile(source,target);console.log(`${to}: ${(await fs.stat(target)).size} bytes`);}})().catch(e=>{console.error(e);process.exitCode=1});
