const form=document.querySelector('.contact-form');
if(form){
  const inquiry=form.elements.namedItem('inquiry');
  const product=form.elements.namedItem('product');
  const productField=document.querySelector('.contact-product-field');
  const cards=[...document.querySelectorAll('[data-contact-intent]')];
  const intentIndex={demo:0,information:1,partnership:3};
  const updateProductField=()=>{
    const index=Number(inquiry.selectedOptions[0]?.dataset.intentIndex??-1);
    const visible=[0,1,2,4].includes(index);
    productField.hidden=!visible;
    product.required=index===0;
    productField.classList.toggle('is-active',visible);
  };
  inquiry.addEventListener('change',updateProductField);
  form.addEventListener('contact:reset',updateProductField);
  cards.forEach((card,index)=>{
    card.style.setProperty('--contact-delay',`${index*90}ms`);
    card.addEventListener('click',()=>{
      const targetIndex=intentIndex[card.dataset.contactIntent];
      const option=[...inquiry.options].find(item=>Number(item.dataset.intentIndex)===targetIndex);
      if(option){inquiry.value=option.value;inquiry.dispatchEvent(new Event('change',{bubbles:true}));}
      requestAnimationFrame(()=>document.querySelector('#contact-form')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'}));
    });
  });
  updateProductField();

  let rememberedIntent=Number(inquiry.selectedOptions[0]?.dataset.intentIndex??-1);
  const languageObserver=new MutationObserver(()=>{
    requestAnimationFrame(()=>{
      const option=[...inquiry.options].find(item=>Number(item.dataset.intentIndex)===rememberedIntent);
      if(option)inquiry.value=option.value;
      updateProductField();
    });
  });
  languageObserver.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  inquiry.addEventListener('change',()=>{rememberedIntent=Number(inquiry.selectedOptions[0]?.dataset.intentIndex??-1);});

  const motionItems=[form,...document.querySelectorAll('.contact-detail-card,.contact-expert-card,.contact-architecture')];
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver'in window){
    document.documentElement.classList.add('contact-motion-ready');
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}
    }),{threshold:.08,rootMargin:'0px 0px -5% 0px'});
    motionItems.forEach((item,index)=>{if(item.matches('.contact-detail-card,.contact-expert-card'))item.style.setProperty('--contact-delay',`${(index%3)*75}ms`);observer.observe(item);});
  }
}
