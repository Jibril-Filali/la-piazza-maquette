/* Les boissons en 3D (accueil) : un carrousel de canettes posées en arc, celle du milieu en avant
   avec son nom en très grand dessous. On fait défiler la page pour passer d'une canette à l'autre ;
   les flèches et le sélecteur du bas font la même chose.
   Les canettes sont modélisées ici avec three.js (profil d'une canette 33 cl fine : fond bombé,
   bord roulé, opercule et anneau) et éclairées par un petit studio de bandes lumineuses.
   Les étiquettes sont dessinées en code (aucun modèle ni image téléchargés). */
(()=>{
const zone=document.getElementById('boissons3d'); if(!zone||!window.THREE) return;
const T=THREE, TAU=Math.PI*2, calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
const petit=()=>innerWidth<700;

/* Les boissons de La Piazza (liste donnée par le restaurant). */
const BOISSONS=[
  {id:'coca',nom:'Coca-Cola',type:'Original',lueur:'#f40009',cl:'33 cl'},
  {id:'fanta',nom:'Fanta',type:'Orange',lueur:'#ff8a00',cl:'33 cl'},
  {id:'orangina',nom:'Orangina',type:'Avec pulpe',lueur:'#ffb000',cl:'33 cl'},
  {id:'schweppes',nom:'Schweppes',type:'Agrumes',lueur:'#ffd000',cl:'33 cl',clair:true},
  {id:'sprite',nom:'Sprite',type:'Citron, citron vert',lueur:'#00c95a',cl:'33 cl'},
  {id:'sevenup',nom:'7Up',type:'Citron',lueur:'#2fd16a',cl:'33 cl'},
  {id:'lipton',nom:'Lipton Ice Tea',type:'Pêche',lueur:'#ffc400',cl:'33 cl',clair:true},
  {id:'fuze',nom:'Fuze Tea',type:'Pêche, hibiscus',lueur:'#ff7a66',cl:'33 cl'},
  {id:'arizona',nom:'Arizona',type:'Thé vert',lueur:'#4fd1ad',cl:'50 cl',forme:[1.08,1.12],clair:true},
  {id:'oasis',nom:'Oasis',type:'Tropical',lueur:'#ff9a00',cl:'33 cl'},
  {id:'redbull',nom:'Red Bull',type:'Energy drink',lueur:'#3a63d8',cl:'25 cl',forme:[.9,.9]}
];
/* Fiche de chaque boisson : valeurs pour 100 ml relevées sur les fiches techniques des marques
   (versions vendues en France, canette), à vérifier sur les canettes livrées au restaurant. */
const INFOS={
  coca:{kj:180,kcal:42,glu:10.6,suc:10.6,sel:0,gaz:1,caf:'environ 10 mg pour 100 ml',
    ingr:"Eau gazéifiée, sucre, colorant : caramel E150d, acidifiant : acide phosphorique, arômes naturels (dont caféine)."},
  fanta:{kj:109,kcal:27,glu:6.5,suc:6.5,sel:0,gaz:1,jus:'10 % de jus d’orange',
    ingr:"Eau gazéifiée, jus d’orange à base de concentré 10 %, sucre, jus de citron à base de concentré 2 %, conservateur : sorbate de potassium, arômes naturels d’orange et autres arômes naturels, édulcorants : acésulfame K et sucralose, stabilisant : gomme guar, colorant : caroténoïdes."},
  orangina:{kj:161,kcal:38,mg:.1,glu:9,suc:8.9,pro:.1,sel:.01,gaz:1,jus:'10 % de jus d’agrumes',
    ingr:"Eau gazéifiée, jus d’orange et autres agrumes à base de concentrés 10 % (orange 9 % dont pulpe 1 %, pamplemousse, mandarine), sucre, concentré d’écorces d’orange et de mandarine, acidifiant : acide citrique, arômes naturels d’orange."},
  schweppes:{kj:81,kcal:19,glu:4.5,suc:4.4,sel:.01,gaz:1,
    ingr:"Eau gazéifiée, sucre, extrait d’orange, acidifiant : acide citrique, conservateur : sorbate de potassium, édulcorants : acésulfame K et sucralose, arôme naturel d’agrumes et autres arômes naturels, amidon modifié, antioxydant : acide ascorbique, stabilisant : E445."},
  sprite:{kj:139,kcal:33,glu:7.9,suc:7.9,sel:.03,gaz:1,
    ingr:"Eau gazéifiée, sucre, acidifiants : acide citrique et acide tartrique, arômes naturels de citron et de citron vert, correcteur d’acidité : citrates de sodium."},
  sevenup:{kj:82,kcal:19,glu:4.6,suc:4.6,sel:.03,gaz:1,
    ingr:"Eau gazéifiée, sucre, acidifiants : acide citrique et acide malique, arômes naturels de citron et de citron vert et autres arômes naturels, correcteur d’acidité : citrate de sodium, édulcorant : glycosides de stéviol."},
  lipton:{kj:75,kcal:19,glu:4.4,suc:4.3,sel:.03,the:1,
    ingr:"Eau, sucre, fructose, acidifiants : acide citrique et acide malique, extrait de thé noir, pêche 0,1 %, correcteur d’acidité : citrate trisodique, arômes, antioxydant : acide ascorbique, édulcorant : glycosides de stéviol."},
  fuze:{kj:80,kcal:19,glu:4.3,suc:4.3,sel:.03,the:1,
    ingr:"Infusion de thé noir (eau, infusion concentrée de thé noir), jus de pêche à base de concentré, sucre, acidifiants : acide citrique, citrates de sodium et acide malique, arôme naturel de pêche et arômes naturels, antioxydant : acide ascorbique, extrait d’hibiscus, édulcorant : glycosides de stéviol."},
  arizona:{kj:78,kcal:19,glu:5,suc:4.7,sel:0,the:1,
    ingr:"Eau, sucre, jus de poire à base de concentré 2 %, fructose, miel 0,43 %, extrait de thé vert 0,12 %, antioxydant : acide ascorbique, acidifiant : acide citrique, arôme naturel, édulcorant : glycosides de stéviol."},
  oasis:{kj:111,kcal:26,glu:6.1,suc:6,pro:.1,sel:.03,jus:'12 % de jus de fruits',
    ingr:"Eau, jus de fruits à base de concentrés 12 % (orange 6 %, pomme, mangue 0,08 %, fruit de la passion 0,06 %), sucre, sirop de fructose, acidifiants : acide citrique et acide malique, arômes naturels, correcteur d’acidité : citrate de sodium, antioxydant : acide ascorbique, colorant : extrait de paprika, arôme naturel d’orange."},
  redbull:{kj:195,kcal:46,glu:11,suc:11,sel:.1,gaz:1,caf:'32 mg pour 100 ml, 80 mg dans la canette',
    alerte:"Teneur élevée en caféine. Déconseillé aux enfants et aux femmes enceintes ou allaitantes (32 mg / 100 ml).",
    ingr:"Eau, saccharose, glucose, acidifiant : acide citrique, dioxyde de carbone, taurine (0,4 %), correcteurs d’acidité : carbonates de sodium et de magnésium, caféine (0,03 %), vitamines (niacine, acide pantothénique, B6, B12), arômes, colorants : caramel ordinaire et riboflavine."}
};
const COCA_D='M16.813 8.814s-.45.18-.973.756c-.524.577-.828 1.225-.603 1.397.087.066.287.079.65-.25a2.864 2.864 0 00.766-1.063c.234-.57.16-.833.16-.84m2.863 1.038c-.581-.299-1.006-.664-1.448-.89-.422-.216-.695-.307-1.036-.261a1.057 1.057 0 00-.14.035s.176.6-.523 1.607c-.708 1.022-1.35 1.015-1.533.734-.191-.296.056-.9.468-1.437.432-.562 1.19-1.028 1.19-1.028s-.241-.148-.835.19c-.58.326-1.577 1.107-2.502 2.423-.926 1.316-1.11 2.04-1.242 2.61-.132.57-.012 1.18.62 1.18s1.368-.964 1.576-1.299c.386-.624.637-1.581.112-1.45-.259.065-.468.351-.6.627a2.683 2.683 0 00-.19.554 2.185 2.185 0 00-.513.298 3.788 3.788 0 00-.486.43s.002-.456.365-1.194c.364-.737 1.03-1.074 1.408-1.106.34-.027.783.262.408 1.327-.375 1.065-1.483 2.36-2.646 2.376-1.073.015-1.776-1.355-.282-3.745C13.501 9.19 15.441 8.38 16.07 8.29c.63-.09.835.187.835.187a2.709 2.709 0 011.197-.197c.77.052 1.364.596 2.15.979-.205.195-.4.4-.575.592m3.454-.89c-.533.342-1.27.652-1.979.586-.179.185-.371.4-.563.634 1.228.243 2.305-.519 2.877-1.167A3.82 3.82 0 0024 8.248a4.792 4.792 0 01-.869.714m-1.636 3.462a.268.268 0 00.023-.051.124.124 0 00-.113-.108c-.117-.005-.277.017-.695.48a6.303 6.303 0 00-.89 1.263c-.24.438-.337.764-.2.848a.199.199 0 00.146.015c.093-.022.199-.11.36-.295.075-.088.158-.212.258-.349.277-.376.973-1.563 1.111-1.803m-4.349.504c.07-.182.159-.541-.026-.682-.199-.15-.705.201-.708.561-.003.369.357.535.443.559.05.013.066.01.09-.029a3.284 3.284 0 00.201-.409m-.383.67a1.531 1.531 0 01-.348-.222 1.116 1.116 0 01-.26-.317c-.008-.012-.015-.003-.023.008-.007.01-.039.039-.309.434-.27.396-.684 1.216-.31 1.355.241.09.641-.331.86-.61a5.21 5.21 0 00.402-.614c.012-.023 0-.029-.012-.034m4.258.947c-.102.163-.218.476.117.281.41-.236.994-1.123.994-1.123h.265a8.88 8.88 0 01-.803 1.054c-.415.46-.922.879-1.28.837-.416-.048-.286-.596-.286-.596s-.596.635-1.01.59c-.557-.062-.387-.751-.387-.751s-.63.774-1.06.75c-.673-.04-.504-.859-.316-1.436.1-.308.193-.55.193-.55s-.067.017-.21.038c-.076.011-.212.019-.212.019s-.28.495-.505.792c-.224.297-1.178 1.322-1.74 1.117-.518-.19-.346-.984-.044-1.615.44-.92 1.68-2.243 2.396-2.068.741.18.017 1.532.017 1.532s0 .005.007.009c.015.005.054.01.143-.008a1.605 1.605 0 00.271-.08s.746-1.561 1.569-2.583c.823-1.02 2.465-2.78 3.11-2.354.156.105.086.465-.126.902a2.891 2.891 0 01-.291.078c.142-.258.236-.475.264-.627.097-.528-1.135.585-2.015 1.78a16.594 16.594 0 00-1.409 2.28 3.86 3.86 0 00.454-.324 13.002 13.002 0 001.118-1.043 12.169 12.169 0 00.951-1.098 2.58 2.58 0 00.28-.029 12.054 12.054 0 01-1.05 1.24c-.35.355-.73.737-1.061 1.015a8.84 8.84 0 01-.931.691s-.77 1.553-.351 1.652c.246.06.732-.69.732-.69s.635-.967 1.017-1.404c.522-.593.97-.936 1.42-.942.261-.005.415.273.415.273l.123-.19h.757s-1.414 2.398-1.527 2.579m2.111-5.58c-.533.341-1.27.651-1.979.585-.18.185-.371.4-.564.634 1.229.243 2.305-.518 2.878-1.167A3.82 3.82 0 0024 8.248a4.792 4.792 0 01-.869.714m-10.63 1.177h-.72l-.407.658h.72zm-3.41 2.277c.307-.42 1.152-1.891 1.152-1.891a.124.124 0 00-.112-.108c-.117-.006-.312.034-.7.519-.387.485-.688.87-.907 1.272-.24.438-.346.747-.207.831a.205.205 0 00.144.015c.09-.022.208-.113.369-.298a5.57 5.57 0 00.262-.34m-3.863-1.99c-.199-.15-.705.201-.708.56-.003.369.456.482.515.484a.09.09 0 00.05-.01.06.06 0 00.024-.027 3.483 3.483 0 00.146-.325c.07-.183.158-.541-.027-.682m-.3 1.27a1.678 1.678 0 01-.39-.18.812.812 0 01-.279-.309c-.007-.012-.015-.003-.022.008-.007.01-.047.061-.318.458-.27.398-.672 1.21-.296 1.35.24.09.644-.334.864-.612a7.24 7.24 0 00.455-.681c.009-.024 0-.03-.014-.034m5.88.244h.263s-1.321 1.912-2.068 1.823c-.416-.049-.293-.563-.293-.563s-.585.685-1.123.546c-.487-.125-.172-.936-.172-.936-.056.022-1.111 1.211-1.853.926-.776-.3-.373-1.296-.225-1.595.125-.253.263-.499.263-.499s-.119.034-.195.051l-.186.04s-.367.596-.591.894c-.225.297-1.178 1.32-1.74 1.117-.562-.204-.423-.99-.107-1.615.512-1.012 1.726-2.256 2.458-2.068.739.189.127 1.388.127 1.388s.147.019.5-.222c.507-.346 1.176-1.277 1.901-1.167.342.051.66.4.225 1.064-.139.213-.372.403-.55.215-.111-.118-.014-.33.103-.477a.457.457 0 01.39-.179s.12-.273-.185-.269c-.247.005-.871.58-1.223 1.16-.323.533-.813 1.441-.322 1.639.451.182 1.309-.836 1.706-1.37.397-.533 1.302-1.742 2.062-1.79.261-.017.417.221.417.221l.088-.139h.759s-1.43 2.387-1.542 2.567c-.088.141-.204.46.117.281.322-.178.996-1.043.996-1.043m-.414 3.824a3.144 3.144 0 00-1.908-.557 1.17 1.17 0 00-.93.504c-.29-.505-.862-.815-1.747-.808-1.43.016-2.849.676-3.972.675-1.077 0-1.863-.677-1.837-1.88.047-2.109 1.83-4.009 3.16-4.864.767-.49 1.409-.637 1.828-.59.306.034.674.388.442.909-.341.761-.812.699-.795.335.01-.237.168-.386.286-.469a.582.582 0 01.278-.068c.068-.057.117-.474-.429-.337-.546.137-1.21.676-1.84 1.371-.63.696-1.61 2.011-1.852 3.392-.113.64-.039 1.808 1.48 1.795 1.287-.01 3.185-.859 4.929-.841a3.34 3.34 0 011.725.472c.451.278.992.684 1.184.961';
const TAUREAU_D='M22.381 11.374c-.389 1.244-1.019 2.33-2.142 3.082l-.33.251-.264.236-.091.107-.025.041-.011.028-.004.016v.013l.001.009.002.007.002.006.005.007.002.002.01.008.012.007.011.004a.16.16 0 0 0 .046.006h.024c.178-.007.512-.141.629-.245l-.139.137-.164.149-.173.146-.18.141-.185.136-.197.134-.204.13-.206.123-.213.118-.223.115-.226.108-.225.1-.236.097-.045.018c-1.97.763-4.327.854-5.914-.44.353.344.787.728 1.199.98-.251-.043-.429-.237-.666-.311.004.008.575.751 2.282.946l.316.032.48.031.464.014.448-.009.44-.039.464-.084.401-.107.599-.181.294-.081.128-.033c.104-.026.214-.052.333-.077l.041-.009c.073.031-.524.339-1.344.57-.361.132-.739.2-1.119.227l-.269.012-.216.001-.218-.005-.264-.015-.315-.027-.31-.034-.056-.007c-.401-.049-.781-.107-1.122-.143h-.006.006c.03.015.209.096 1.067.402-.061.022-.346.061-1.536-.448 2.417 1.392 4.988.759 7.266-.585l.352-.215.053-.034.294-.191.151-.103c.178-.121.353-.246.526-.374 0 .009-.004.021-.004.031a.963.963 0 0 0 .075.01c-.014.041-.014.041-.214.279.435-.351.659-.896 1.12-1.225-.236.473-.538.813-1.1 1.361.033-.024.064-.051.095-.078l.028-.026-.028.026a7.88 7.88 0 0 1-3.682 1.965c.126-.014.251-.039.373-.073-.22.061-.227.068-.32.099.058-.007.058-.007.358-.068-.175.086-.377.127-.865.226 2.806-.444 5.721-2.571 5.956-5.449a.142.142 0 0 1-.152-.143c.009-.562-.147-.982-.42-1.302-.163.58-.413 1.136-1.027 2.072-.26.393-.72.41-1.005.771l-.021-.013-.032-.028-.005-.003-.004-.002-.001-.001h-.003l-.007.001h-.003l-.001.001a.193.193 0 0 0-.058.051l.062-.07.067-.092.016-.031.005-.014.002-.01v-.01l-.001-.009-.001-.003-.002-.004-.001-.003-.003-.003a.027.027 0 0 0-.005-.006l-.009-.006-.04-.019-.006-.004-.004-.004-.002-.003-.002-.002-.002-.006v-.006l.001-.007.004-.011.023-.034.014-.016c.622-.687 1.192-1.306 1.438-2.228l.006-.021-.027.032c-.087.103-.147.147-.24.265l.11-.39.035-.127.065-.26.052-.225a.859.859 0 0 0-.118-.055Zm-2.257 6.199a9.006 9.006 0 0 1-1.105.547c-.38.155-.768.279-1.152.354a10.026 10.026 0 0 0 2.257-.901Zm-6.505.203.051.02-.001-.012-.05-.008Zm3.644-2.807c-.372-.201-.515-.63-.744-.945-.6-.62-.701-1.681-.858-2.549-.158-.843-.878-1.467-1.378-2.119-.443-.361-1.599-1.457-2.145-1.632-.72-.299-1.348.267-1.947.544-.487.201-1.002.258-1.432.63-.674.865-1.079.173-1.861.858-1.165 1.22-1.606.146-3.207 1.575-.429.257-.831.515-1.348.487-.823-.039-1.103-1.145-.459-1.633.449-.502 1.552-1.019 1.004-1.831-.57-.508-1.24-.292-1.918-.858-.313.49.087 1.155.601 1.318.211.131.701-.078.802.227-.217.434-.81.669-1.088 1.089-.693.8-.009 2.112.973 2.173.363.117.825-.179 1.06-.057.028.286 0 .544.057.802.027.282.348.584.172.858-.285.245-.654.37-1.03.347-.195.225-.228.48-.344.744-.142.258-.428.372-.629.487-.133.201-.265.424-.545.458-.171.201-.2.458-.257.716.716.19.87.094 1.26-.515.143-.143.344-.029.486 0 .407-.049.711-.321 1.003-.573 1.042-.272 1.032.41 2.233-.372.201-.086.287-.315.373-.487.1-.192.378-.562.028-.658-.899 1.819-2.464.338-3.665 1.715-.184.051-.041-.235 0-.287.862-1.256 2.823-.15 3.493-1.776.117-.25.051-1.247.343-1.232.029 0 .115.029.115.086-.278 1.214-.094 1.591 1.202 1.378.444-.128 1.716.325 1.69-.286 0-.114-.115-.171 0-.257.028-.029.114 0 .143.028.081.49.511.85.919 1.06.823.56.49 1.291-.459 1.26-.315-.172-.4-.487-.63-.745-.267-.234-.633-.122-.944-.057-.155.233.212.511.286.745.143.086.344-.058.458.114.115.171.172.344.344.458.496.476 1.532-.36 2.061-.401.463.051.674-.371.831-.716.261-.477-.434-.948-.487-1.374-.158-.044-.368-.167-.487 0 .088.213.579.993.544 1.231-.064.173-.21.572-.429.544.058-.2.144-.428.144-.658-.105-.245-.565-.953-.602-1.203.092-.242.562-.102.744-.344.201-.315.258-.629.316-1.03a.127.127 0 0 1 .086-.087c.279.18-.005 1.042-.172 1.232-.016.297.568.098.687 0 .221.046.67-.175.773-.029a1.545 1.545 0 0 0-.286.573c-.172.2-.458.344-.458.63.031.18.273-.11.286.114-.249.317-.218.394-.143.745.261.368.761.065 1.088-.028.552-.217 1.172.126 1.604-.459.116.01.222.074.286.172.319.335.769.513 1.231.487.188-.13-.222-.233-.286-.287-.201-.114-.459-.286-.516-.515-.075-.32-.306-.613-.458-.916.669.01.739 1.406 1.716 1.203.048-.033.043-.069.029-.115l-.259-.057Zm-16.866.687c-.339.139-.159.558-.371.773 0 .028-.058.086 0 .115.142.028.257.086.429.114.076-.256.15-.541.2-.773-.058-.086-.143-.2-.258-.229Zm17.317-.39c-.085.109-.274.115-.356.19a.115.115 0 0 0-.023.082.24.24 0 0 1-.073.242c-.087.094-.25.136-.397.126-.734.008-1.092-.351-1.392-.523-.41.265-.665.37-1.201.287-.315-.025-.596.134-.902.212.434.372 2.193.844 1.545.524-1.072-.607-.295-.203.645.019a6.905 6.905 0 0 0 1.625.2 8.043 8.043 0 0 0 2.427-1.279.342.342 0 0 1-.118-.021.192.192 0 0 1-.095-.081c-.031-.052-.048-.136.023-.251.074-.119.286-.327.734-.651a.014.014 0 0 1 .004-.003c1.097-.736 1.71-1.8 2.088-3.015a4.09 4.09 0 0 0-.798-.2c-.405 1.006-.503 1.716-1.458 2.285-1.108.725-.414.539-.403.534.086-.035.168-.079.245-.132-.429.689-1.174 1.129-2.063 1.327a.206.206 0 0 1-.057.128Zm-16.687.39c.2-.115.315-.315.401-.487-.062-.096-.136-.223-.286-.172-.137.106-.28.201-.429.287-.072.194.107.439.315.372h-.001Zm8.648-.63c.114.143.114.343.258.458a.617.617 0 0 0 .486-.143c.086-.057-.028-.143-.057-.229-.086-.115-.028-.344-.229-.344-.217.051-.455-.012-.659.057 0 .087.172.087.201.201Zm5.125-.344a1.694 1.694 0 0 1-.4.057h-.029c-.169-.156.184-.468.372-.458h.086c.105.044.078.32-.029.401Zm7.828-3.179c-.038.169-.078.328-.12.489a.142.142 0 0 1 .133.177c-.243.936-.807 1.571-1.433 2.262l.003.005c.1-.07.207-.127.313-.184.163-.088.326-.176.442-.351.632-.962.872-1.515 1.032-2.115-.11-.106-.233-.2-.37-.283Zm-.948-2.516.117.073c1.725 1.116 2.457 3.197 1.833 4.905l.006-.005c.29-.834.408-1.718.349-2.599-.306-2.281-1.087-4.283-3.87-5.019 1.721.416 1.85.631 2.075.779-1.337-1.235-3.49-1.664-5.667-1.295 1.253-.404 3.303-.361 4.61.417l.031.019c-3.108-1.906-6.839-1.075-9.134 1.114.429.083.806.366 1.157.637l.109-.059.127-.064.131-.062.27-.119.281-.11.295-.105.306-.096.285-.079.323-.079.299-.064.273-.05.17-.027.17-.025.138-.018.172-.019c1.705-.182 3.539.045 4.907.946l.013.008a4.445 4.445 0 0 1 1.518 1.685c-.033.021-.065.016-.094-.001l-.038-.029-.108-.115-.02-.015c-.014-.005-.046-.036-.061-.043l-.209-.189-.248-.186-.266-.162-.044-.024c-.773-.418-1.714-.603-2.55-.779l-.051-.01.415.146.459.135.494.143.299.099.242.094.16.071.143.072.085.046.098.058Zm-1.112 4.436c.186-.409.62-.629.762-1.123-.021.073.134.103.195.103.245-.042.251-.379.33-.449-.061.766-.578 1.393-1.144 1.912a.255.255 0 0 0-.244-.011c-.024-.144.286-.344.101-.432Zm-5.023-.402c-.032.056-.081.202-.143.201-.062-.001-.089.009-.086-.057-.005-.193-.036-.429-.201-.544-.374-.582-.468.147-.601.057-.08-.162.046-.345.115-.487.032-.038.044-.083.086-.114.061-.353.383-.152.458.057.197.245.429.521.401.802-.029-.029-.029.028-.029.085Zm-.549-3.278c-.217-.28-.442-.582-.683-.803 1.207-.431 3.157-.54 4.121-.577.228-.007.352-.022.403-.037a.18.18 0 0 0 .087-.052.143.143 0 0 0 .037-.115.15.15 0 0 0-.066-.11.573.573 0 0 0-.18-.059 8.12 8.12 0 0 0-1.056-.106h-.002c-.657 0-1.409.067-2.124.192.255-.086.515-.156.779-.209a.142.142 0 0 0 .114-.146.143.143 0 0 0-.128-.134c-.122-.013-.895.075-1.605.241-.485.113-.938.266-1.149.438a.08.08 0 0 0-.013.013c-.071-.06-.143-.119-.213-.176 1.546-.816 4.032-1.269 6.157-.782 1.178.269 2.246.83 2.973 1.785-.868-.665-2.087-.901-3.134-1.122a.142.142 0 0 0-.082.27c.762.303 1.566.393 2.28.798 1.572.902 2.381 2.603 2.161 4.159.016-.994-.449-1.573-1.164-1.938-2.191-.92-4.263.309-6 .558v-.014l-.003-.005c-.1-.215.937-.435 1.075-.518.082-.085.222-.056.315-.132.092-.091.23-.111.353-.135.323-.165.679-.219 1.039-.226.127.019.245-.052.372-.043a.347.347 0 0 1 .188-.03c.385-.029.779-.065 1.111-.299.035-.021.153-.086.053-.099-.629-.17-.932.26-1.506-.256.009-.022-.181-.103-.208-.103-.304.061-.589.197-.905.202-.144.032-.201-.04-.345-.04-.193.045-.46.169-.657.184-.092-.017-.542.218-.551.056a.017.017 0 0 1-.01 0c-.048-.182 2.822-1.254 1.641-.532.065.056.447-.105.807-.132.404-.086.941.211 1.118-.185-.007-.065-.162-.046-.2-.019-.077.042-.16.014-.241.032-.135.016-.66-.079-.779-.071-.095-.081.528-.064.583-.073.205-.031.452-.077.657-.115.091-.011.183-.013.274-.006.186.044.684-.024.153-.153-.14-.027-.581-.041-.652-.019-.108.014-.576.153-.825.095-.225-.068.7-.106.59-.168-1.148-.145-2.457-.109-4.724 1-.072-.089-.15-.183-.236-.284Zm-2.543.902c-.029.029-.058.029-.115.029-.077-.29-.104-.592-.258-.831-.08-.079-.184-.181-.115-.315a.138.138 0 0 1 .173-.029c.262.196.306.469.315.802.057.057.028.229 0 .344Zm9.227-1.658Zm-7.497-.15.213-.075.252-.076.266-.068.313-.068.36-.067.313-.049.37-.049.442-.05.467-.042.53-.036.414-.023.446-.018.194-.018.035-.008.013-.005.005-.003v-.001l.003-.002v-.001l.001-.004c0-.002-.001-.004-.004-.007l-.004-.003-.006-.003c-.113-.058-.879-.133-1.149-.136-1.19 0-2.697.224-3.712.611l.238.201Zm2.074-1.11.027.001a6.503 6.503 0 0 0-.867.238l-.496.169-.452.166-.341.132-.285.117-.209-.174c.434-.355 1.968-.598 2.491-.642l.132-.007Zm3.546.188c.08.059.363.23.812.232a.143.143 0 0 0 .131-.086.143.143 0 0 0-.028-.154c-.09-.093-.249-.173-.434-.235-.245-.082-.537-.139-.734-.184a.14.14 0 0 0-.102.016.143.143 0 0 0-.068.083.14.14 0 0 0 .008.111c.01.021.039.059.094.09.075.041.234.099.321.127Zm-.287-.278c-.003-.004-.002-.008.003-.011.302.069.834.165 1.057.344l.04.035a1.47 1.47 0 0 1-.438-.066l-.099-.035-.092-.042-.065-.037a.216.216 0 0 1-.05-.036h.001l-.277-.103-.043-.021a.106.106 0 0 1-.037-.028Zm.305.284.002.001a.203.203 0 0 0-.002-.001Z';
const N=BOISSONS.length, PLACES=N<9?N*2:N;           // assez de canettes pour remplir l'arc
const $=s=>zone.querySelector(s);

/* ---------- texte, sélecteur et flèches ---------- */
const nomEl=$('.b3-nom'), ditEl=$('.b3-dit'), numEl=$('.b3-num'), btn=$('.b3-commande');
// le sélecteur du bas : un trait par boisson, celui de la boisson montrée s'allonge et prend sa couleur
const choix=$('.b3-choix');
choix.innerHTML=BOISSONS.map((p,i)=>`<button type="button" data-i="${i}" style="--c:${p.lueur}" aria-label="${p.nom}"><i></i><span>${p.nom}</span></button>`).join('');
const traits=[...choix.children];
let affiche=-1;
function texte(i,direct){
  if(i===affiche) return; const avant=affiche; affiche=i; const p=BOISSONS[i];
  zone.style.setProperty('--b3-lueur',p.lueur);
  const deux=n=>String(n).padStart(2,'0'); numEl.textContent=`${deux(i+1)} / ${deux(N)}`;
  btn.dataset.ajout='boissons:'+p.nom; btn.setAttribute('aria-label','Commander '+p.nom);
  traits.forEach((t,k)=>t.setAttribute('aria-current',k===i?'true':'false'));
  const html=`<span class="b3-l"><span>${p.nom}</span></span>`;
  ditEl.textContent=`${p.type} · canette ${p.cl}`;
  if(direct||calme||!window.gsap||avant<0){nomEl.innerHTML=html;return}
  const sens=i>avant?1:-1;
  gsap.killTweensOf(nomEl.querySelectorAll('.b3-l > span'));
  gsap.to(nomEl.querySelectorAll('.b3-l > span'),{yPercent:-110*sens,duration:.28,ease:'power2.in',stagger:.04,onComplete(){
    if(affiche!==i) return; nomEl.innerHTML=html;
    gsap.fromTo(nomEl.querySelectorAll('.b3-l > span'),{yPercent:110*sens},{yPercent:0,duration:.75,ease:'expo.out',stagger:.07});
  }});
  gsap.fromTo(ditEl,{opacity:0,y:10},{opacity:1,y:0,duration:.5,delay:.2,ease:'power2.out',overwrite:true});
}

/* ---------- rendu ---------- */
const toile=$('canvas');
const R=new T.WebGLRenderer({canvas:toile,antialias:true,alpha:true,powerPreference:'high-performance'});
R.outputEncoding=T.sRGBEncoding; R.toneMapping=T.ACESFilmicToneMapping; R.toneMappingExposure=1.15;
R.setPixelRatio(Math.min(devicePixelRatio,petit()?2:1.75));
const S=new T.Scene(), C=new T.PerspectiveCamera(24,1,.1,60);
S.fog=new T.Fog(0x0a0706,10,17);

/* Le studio : fond noir et bandes lumineuses, cuits une fois dans une carte d'environnement.
   Ce sont ces bandes qui dessinent les longs reflets verticaux sur le métal. */
{
  const pm=new T.PMREMGenerator(R), st=new T.Scene();
  st.background=new T.Color(0x020202);
  const bande=(w,h,x,y,z,i,c=0xffffff)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,y*.3,0);st.add(m)};
  bande(14,5,0,9,1,2.2);                 // grande boîte à lumière au-dessus
  bande(1.3,14,-6.5,1,3.5,5,0xf2f6ff);   // bande froide à gauche
  bande(.9,14,6.5,1,2.5,3.6,0xfff0dc);   // bande chaude à droite
  bande(.5,12,-3.2,0,7,2.2);             // fine bande de face, côté gauche
  bande(.7,12,5,0,-7,2.8);               // contre-jour à droite
  bande(.7,12,-5,0,-7,2.2);              // contre-jour à gauche
  bande(16,3,0,-8,0,.25,0xffd9b8);       // sol légèrement chaud
  S.environment=pm.fromScene(st,0).texture; pm.dispose();
}
const cle=new T.DirectionalLight(0xffffff,1.1); cle.position.set(-3,6,8); S.add(cle);
const lueur=new T.PointLight(0xff7a2e,0,12,1.6); lueur.position.set(0,-2.6,2.5); S.add(lueur);

/* ---------- la canette ---------- */
const V=(r,y)=>new T.Vector2(r,y);
const Y0=-1.15, Y1=1.15;                         // zone imprimée : de la base du corps au col
const corpsGeo=(()=>{const g=new T.LatheGeometry([V(.5,Y0),V(.5,.96),V(.498,1.0),V(.49,1.045),V(.474,1.09),V(.458,1.125),V(.447,1.15)],160);
  g.rotateY(Math.PI);                            // la jointure de l'étiquette passe derrière
  const pos=g.attributes.position, uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setY(i,(pos.getY(i)-Y0)/(Y1-Y0)); return g})();
const fondGeo=new T.LatheGeometry([V(0,-1.07),V(.16,-1.09),V(.28,-1.14),V(.35,-1.2),V(.372,-1.245),V(.386,-1.262),V(.4,-1.26),V(.425,-1.24),V(.46,-1.205),V(.488,-1.175),V(.5,Y0)],96);
const hautGeo=new T.LatheGeometry([V(.447,1.15),V(.447,1.175),V(.452,1.196),V(.453,1.213),V(.445,1.227),V(.431,1.23),V(.42,1.221),V(.416,1.203),V(.413,1.178),V(.405,1.161),V(.39,1.158),V(.335,1.16),V(.326,1.167),V(.302,1.169),V(.292,1.162),V(.2,1.163),V(0,1.165)],128);
const alu=new T.MeshPhysicalMaterial({color:0xd4d6da,metalness:1,roughness:.24,clearcoat:.4,clearcoatRoughness:.2});
const aluMat=new T.MeshPhysicalMaterial({color:0xc4c7cc,metalness:1,roughness:.34});
// l'anneau d'ouverture : une plaque arrondie percée de deux trous
const anneauGeo=(()=>{
  const s=new T.Shape(), r=.075, L=.2;
  s.moveTo(-r,0); s.absarc(0,0,r,Math.PI,0,true); s.lineTo(r,L); s.absarc(0,L,r,0,Math.PI,true); s.lineTo(-r,0);
  const t1=new T.Path(); t1.absellipse(0,L+.005,.045,.034,0,TAU,false); s.holes.push(t1);
  const t2=new T.Path(); t2.absarc(0,.0,.018,0,TAU,false); s.holes.push(t2);
  const g=new T.ExtrudeGeometry(s,{depth:.008,bevelEnabled:true,bevelThickness:.004,bevelSize:.006,bevelSegments:3,curveSegments:24});
  g.rotateX(-Math.PI/2); g.translate(0,1.178,0); return g})();
const rivetGeo=new T.CylinderGeometry(.026,.03,.016,24); rivetGeo.translate(0,1.176,0);
// le trait de découpe de l'ouverture, en goutte vers l'avant
const decoupeGeo=(()=>{const pts=[];for(let k=0;k<64;k++){const a=k/64*TAU, rr=.09+.035*Math.cos(a);pts.push(new T.Vector3(Math.sin(a)*rr*1.15,1.171,.2+Math.cos(a)*rr*.8))}
  return new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),96,.0045,6,true)})();

/* condensation (partagée par toutes les canettes) : une carte de relief pour les gouttes et les coulures,
   et une carte de rugosité du vernis : voile givré mat, gouttes et coulures bien lisses */
function gouttes(){
  const w=1024,h=1024,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  const img=x.createImageData(w,h),d=img.data;for(let i=0;i<d.length;i+=4){d[i]=128;d[i+1]=128;d[i+2]=255;d[i+3]=255}
  const cr=document.createElement('canvas');cr.width=cr.height=512;const xr=cr.getContext('2d'),ir=xr.createImageData(512,512),dr=ir.data;
  let graine=7; const hasard=()=>(graine=(graine*16807)%2147483647)/2147483647;
  for(let i=0;i<dr.length;i+=4){const v=36+hasard()*18;dr[i]=dr[i+1]=dr[i+2]=v;dr[i+3]=255}
  const lisse=(px,py)=>{const q=((py>>1)%512*512+(px>>1)%512)*4;dr[q]=dr[q+1]=dr[q+2]=12};
  const goutte=(cx,cy,r,ry)=>{for(let yy=Math.floor(cy-ry);yy<=cy+ry;yy++)for(let xx=Math.floor(cx-r);xx<=cx+r;xx++){
      const dx=(xx-cx)/r, dy=(yy-cy)/ry, q=dx*dx+dy*dy; if(q>=1) continue;
      const px=((xx%w)+w)%w, py=((yy%h)+h)%h, k=(py*w+px)*4, nz=Math.sqrt(1-q);
      d[k]=128+dx*110; d[k+1]=128-dy*110; d[k+2]=128+nz*127; lisse(px,py);
    }};
  for(let n=0;n<900;n++){const r=1.5+Math.pow(hasard(),2.2)*7;goutte(hasard()*w,hasard()*h,r,r*(1.05+hasard()*.35))}
  // coulures : une goutte lourde qui a glissé en laissant une trace lisse derrière elle
  for(let n=0;n<26;n++){const cx=hasard()*w,y0=hasard()*h,l=60+hasard()*220,r=4+hasard()*4;
    for(let t=0;t<l;t++){const yy=y0+t,xx=cx+Math.sin(t*.05+n)*2.5,e=Math.max(1,r*.45*(.6+.4*t/l));
      for(let u=-e;u<=e;u++){const px=((Math.round(xx+u)%w)+w)%w,py=((Math.round(yy)%h)+h)%h,k=(py*w+px)*4;d[k]=128+u/e*60;d[k+2]=240;lisse(px,py)}}
    goutte(cx,y0+l+r*.6,r,r*1.35)}
  x.putImageData(img,0,0); xr.putImageData(ir,0,0);
  const t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; t.repeat.set(3,2);
  const tr=new T.CanvasTexture(cr); tr.wrapS=tr.wrapT=T.RepeatWrapping; tr.repeat.set(3,2);
  return {relief:t,givre:tr};
}

/* les cercles concentriques embossés du couvercle (carte de relief le long du profil) */
const couvercleRelief=(()=>{const c=document.createElement('canvas');c.width=4;c.height=512;const x=c.getContext('2d'),im=x.createImageData(4,512);
  for(let y=0;y<512;y++){const v=128+Math.sin(y*.9)*38*(y>330?1:.35);for(let i=0;i<4;i++){const k=(y*4+i)*4;im.data[k]=128;im.data[k+1]=v;im.data[k+2]=250;im.data[k+3]=255}}
  x.putImageData(im,0,0);return new T.CanvasTexture(c)})();
const aluCouvercle=new T.MeshPhysicalMaterial({color:0xd0d3d8,metalness:1,roughness:.3,clearcoat:.3,clearcoatRoughness:.25,normalMap:couvercleRelief,normalScale:new T.Vector2(.5,.5)});

/* Étiquette : dessinée deux fois avec les mêmes formes, une fois en couleurs, une fois en
   « matières » (vert = rugosité, bleu = métal) pour que l'encre, le blanc et l'alu nu ne brillent pas pareil.
   Chaque marque a son dessin, fait d'après ses canettes actuelles. Les logos Coca-Cola et Red Bull viennent
   de Simple Icons (CC0) ; les marques restent à leurs propriétaires. */
const MAT={fond:[.34,.45],blanc:[.4,.06],encre:[.38,.3],alu:[.13,1],mat:[.6,.1],argent:[.24,.55]};
const LOGO_COCA=new Path2D(COCA_D), LOGO_TAUREAU=new Path2D(TAUREAU_D);
function etiquette(b){
  const faire=(mode,W)=>{
    const H=Math.round(W*.6875), k=W/2048, F=W/2;
    const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
    const mr=g=>`rgb(0,${Math.round(MAT[g][0]*255)},${Math.round(MAT[g][1]*255)})`;
    const P=(g,couleur)=>mode==='c'?couleur:mr(g);                       // une couleur, ou sa matière
    const degrade=(g,x0,y0,x1,y1,arrets)=>{if(mode!=='c')return mr(g);const d=x.createLinearGradient(x0,y0,x1,y1);arrets.forEach(([o,cc])=>d.addColorStop(o,cc));return d};
    const radial=(g,cx,cy,r,arrets)=>{if(mode!=='c')return mr(g);const d=x.createRadialGradient(cx,cy,0,cx,cy,r);arrets.forEach(([o,cc])=>d.addColorStop(o,cc));return d};
    let graine=b.nom.length*97; const h=()=>(graine=(graine*16807)%2147483647)/2147483647;
    const rect=(st,x0,y0,w,hh)=>{x.fillStyle=st;x.fillRect(x0,y0,w,hh)};
    const rond=(st,cx,cy,r)=>{x.fillStyle=st;x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill()};
    const ovale=(st,cx,cy,rx,ry,a=0)=>{x.fillStyle=st;x.beginPath();x.ellipse(cx,cy,rx,ry,a,0,TAU);x.fill()};
    // texte : options ang, penche, max (largeur), contour, ep, gras, relief (décalage en bas), espace
    const texte=(txt,cx,cy,taille,police,st,o={})=>{x.save();x.translate(cx,cy);x.rotate(o.ang||0);if(o.penche)x.transform(1,0,o.penche,1,0,0);
      x.font=police.replace('#',taille*k+'px');if('letterSpacing' in x)x.letterSpacing=(o.espace||0)*k+'px';x.textAlign=o.align||'center';x.textBaseline='middle';
      if(o.max){const w=x.measureText(txt).width;if(w>o.max*k){const s=o.max*k/w;x.scale(s,s)}}
      x.lineJoin='round';
      if(o.relief){x.fillStyle=o.relief[0];for(let i=o.relief[1];i>0;i-=2)x.fillText(txt,0,i*k);if(o.contour){x.lineWidth=(o.ep||14)*k;x.strokeStyle=o.contour;x.strokeText(txt,0,o.relief[1]*k)}}
      if(o.contour){x.lineWidth=(o.ep||14)*k;x.strokeStyle=o.contour;x.strokeText(txt,0,0)}
      x.fillStyle=st;if(o.gras){x.lineWidth=o.gras*k;x.strokeStyle=st;x.strokeText(txt,0,0)}x.fillText(txt,0,0);x.restore()};
    // bulles imprimées : un disque à peine plus clair et un reflet en croissant, comme sur les vraies canettes
    const bulles=(n,st,y0,y1,rmin,rmax,trait)=>{for(let i=0;i<n;i++){const r=(rmin+h()*(rmax-rmin))*k,cx=h()*W,cy=y0*H+h()*(y1-y0)*H;
      if(!trait){rond(st,cx,cy,r);continue}
      x.save();x.globalAlpha=mode==='c'?.22:1;rond(mode==='c'?st:mr('fond'),cx,cy,r);x.globalAlpha=mode==='c'?.75:1;
      x.strokeStyle=mode==='c'?st:mr('blanc');x.lineWidth=Math.max(1.2,r*.16);x.beginPath();x.arc(cx,cy,r*.78,Math.PI*1.05,Math.PI*1.55);x.stroke();x.restore()}};
    const BLANC=P('blanc','#ffffff'), ALU=P('alu','#d7d9dd');
    const H1="800 # 'Hanken Grotesk',sans-serif", ANT="400 # 'Anton',sans-serif", SERIF="italic 700 # Georgia,'Times New Roman',serif";

    ({
    coca(){ // rouge Coca-Cola, grand logo blanc, vague blanche tout autour
      rect(degrade('fond',0,0,0,H,[[0,'#ff1a1f'],[.6,'#e30613'],[1,'#b8000c']]),0,0,W,H);
      x.fillStyle=BLANC;x.beginPath();x.moveTo(0,H*.70);
      for(let X=0;X<=W;X+=6)x.lineTo(X,H*(.665+.05*Math.sin(X/W*TAU*2+.3)));for(let X=W;X>=0;X-=6)x.lineTo(X,H*(.70+.08*Math.sin(X/W*TAU*2+.9)));x.fill();
      const lw=800*k; x.save();x.translate(F-lw/2,H*.40-lw*(7.528/24)/2-8.236*lw/24);x.scale(lw/24,lw/24);x.fillStyle=BLANC;x.fill(LOGO_COCA);x.restore();
      texte('GOÛT ORIGINAL',F,H*.57,46,H1,BLANC,{espace:10});
      // dos : petit logo et table
      x.save();x.translate(W*.06,H*.2);x.rotate(Math.PI/2);x.scale(520*k/24,520*k/24);x.translate(0,-12);x.fillStyle=BLANC;x.fill(LOGO_COCA);x.restore();
    },
    fanta(){ // orange vif, grosses tranches d'orange, logo bleu à relief bleu clair
      rect(degrade('fond',0,0,0,H,[[0,'#ff9e1b'],[1,'#ff6a00']]),0,0,W,H);
      const tranche=(cx,cy,r)=>{rond(P('fond','#ffd166'),cx,cy,r);rond(P('fond','#ffb000'),cx,cy,r*.9);
        for(let s=0;s<10;s++){x.fillStyle=P('fond','#ffe08a');x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,r*.82,s/10*TAU+.05,(s+1)/10*TAU-.05);x.closePath();x.fill()}rond(P('blanc','#fff3cf'),cx,cy,r*.1)};
      [[F-560,.25,170],[F+520,.78,210],[F+880,.2,150],[F-900,.75,190],[F+60,.9,120],[F-200,.08,110]].forEach(([cx,cy,r])=>tranche(cx*k,cy*H,r*k));
      x.save();x.translate(F,H*.47);x.rotate(-.12);
      texte('Fanta',0,0,300,"800 # 'Hanken Grotesk',sans-serif",P('encre','#1640a8'),{relief:[P('encre','#62b5ff'),40],contour:P('blanc','#ffffff'),ep:34,gras:14,max:760});
      x.restore();
      texte('ORANGE',F,H*.7,54,H1,P('encre','#1640a8'),{espace:14,contour:P('blanc','#ffffff'),ep:10});
    },
    orangina(){ // dégradé orange, grosse orange avec son zeste, logo bleu
      rect(degrade('fond',0,0,0,H,[[0,'#ffc21a'],[.55,'#ff9a00'],[1,'#f26a00']]),0,0,W,H);
      rond(radial('fond',F+260*k,H*.66,430*k,[[0,'#ffd56b'],[.7,'#ff9500'],[1,'#e86a00']]),F+260*k,H*.66,400*k);
      ovale(P('fond','#3f8f2f'),F+420*k,H*.38,110*k,40*k,-.5);rond(P('fond','#ffd97a'),F+150*k,H*.52,40*k);
      rond(radial('fond',F-560*k,H*.78,260*k,[[0,'#ffd56b'],[.7,'#ff9500'],[1,'#e86a00']]),F-560*k,H*.78,230*k);
      bulles(160,P('blanc','#fff2c2'),.1,.95,3,9);
      texte('Orangina',F,H*.36,240,"italic 800 # 'Hanken Grotesk',sans-serif",P('encre','#0b3c8c'),{contour:P('blanc','#ffffff'),ep:28,penche:-.1,max:760});
      texte('SECOUEZ-MOI !',F,H*.5,46,H1,P('encre','#0b3c8c'),{espace:8});
    },
    schweppes(){ // jaune safran, bande diagonale, fontaine dorée, logo à empattements
      rect(degrade('fond',0,0,0,H,[[0,'#ffd84a'],[1,'#f5b800']]),0,0,W,H);
      x.fillStyle=P('fond','#e9a800');x.beginPath();x.moveTo(0,H*.72);x.lineTo(W,H*.45);x.lineTo(W,H*.6);x.lineTo(0,H*.87);x.fill();
      // la fontaine
      const fy=H*.25, or=P('encre','#b07a12');
      ovale(or,F,fy+130*k,150*k,22*k);ovale(or,F,fy+40*k,95*k,15*k);rect(or,F-14*k,fy-40*k,28*k,175*k);rond(or,F,fy-52*k,24*k);
      x.strokeStyle=or;x.lineWidth=6*k;for(const s of[-1,1])for(let i=0;i<3;i++){x.beginPath();x.moveTo(F,fy-40*k);x.quadraticCurveTo(F+s*(80+i*40)*k,fy-90*k,F+s*(110+i*45)*k,fy+(40+i*40)*k);x.stroke()}
      texte('Schweppes',F,H*.52,190,SERIF,P('encre','#141414'),{max:760});
      bulles(40,P('blanc','#fff7d6'),.42,.6,4,12,true);
      texte('AGRUMES',F,H*.66,58,H1,P('encre','#141414'),{espace:16});
    },
    sprite(){ // vert franc, logo vertical, symbole citron-citron vert
      rect(degrade('fond',0,0,W,0,[[0,'#006b33'],[.5,'#00a94f'],[1,'#006b33']]),0,0,W,H);
      bulles(90,'#e9fff1',.08,.95,6,30,true);
      x.save();x.translate(F,H*.5);x.rotate(-Math.PI/2);
      texte('Sprite',0,0,330,"italic 800 # 'Hanken Grotesk',sans-serif",BLANC,{contour:P('encre','#0b4d2b'),ep:30,penche:-.15,max:1100,relief:[P('encre','#0b4d2b'),18]});
      x.restore();
      const lx=F+300*k,ly=H*.2;rond(P('blanc','#ffffff'),lx,ly,92*k);
      x.fillStyle=P('encre','#ffe100');x.beginPath();x.arc(lx,ly,80*k,Math.PI/2,Math.PI*1.5);x.fill();
      x.fillStyle=P('encre','#7ed321');x.beginPath();x.arc(lx,ly,80*k,-Math.PI/2,Math.PI/2);x.fill();
      x.strokeStyle=BLANC;x.lineWidth=12*k;x.beginPath();x.moveTo(lx,ly-80*k);x.bezierCurveTo(lx+50*k,ly-30*k,lx-50*k,ly+30*k,lx,ly+80*k);x.stroke();
      texte('CITRON · CITRON VERT',F+300*k,H*.62,36,H1,P('encre','#ffe100'),{ang:-Math.PI/2,espace:8});
    },
    sevenup(){ // vert lumineux, 7UP blanc avec son point rouge, bulles
      rect(radial('fond',F,H*.45,W*.5,[[0,'#5ccf6b'],[.55,'#13a14a'],[1,'#00703a']]),0,0,W,H);
      bulles(130,'#efffef',.05,.95,4,22,true);
      // le logo en un seul bloc serré : grand 7, UP à sa droite, le point rouge entre les deux
      texte('7',F-110*k,H*.46,500,ANT,BLANC,{relief:[P('encre','#00582c'),22]});
      texte('UP',F+10*k,H*.4,300,ANT,BLANC,{relief:[P('encre','#00582c'),18],align:'left'});
      rond(P('encre','#e4002b'),F+20*k,H*.6,58*k);
      texte('SAVEUR CITRON',F,H*.78,48,H1,BLANC,{espace:12});
    },
    lipton(){ // jaune en haut, pêche en bas, pastille rouge Lipton, ICE TEA vert
      rect(degrade('fond',0,0,0,H,[[0,'#ffe100'],[.48,'#ffd000'],[.52,'#ffb347'],[1,'#f2802e']]),0,0,W,H);
      const peche=(cx,cy,r)=>{rond(radial('fond',cx-r*.3,cy-r*.3,r*1.3,[[0,'#ffd29a'],[.5,'#ff8c42'],[1,'#d9472b']]),cx,cy,r);
        ovale(P('fond','#3f9a3a'),cx+r*.55,cy-r*.95,r*.45,r*.18,-.6)};
      [[F-360,.8,150],[F+380,.82,170],[F+40,.93,120],[F-850,.78,160],[F+850,.8,140]].forEach(([cx,cy,r])=>peche(cx*k,cy*H,r*k));
      const bx=F,by=H*.26;ovale(P('encre','#ffcc00'),bx,by,280*k,150*k);ovale(P('encre','#e4002b'),bx,by,262*k,132*k);
      texte('Lipton',bx,by,150,"italic 800 # 'Hanken Grotesk',sans-serif",BLANC,{max:440});
      texte('ICE TEA',F,H*.5,190,ANT,P('encre','#0f7a3b'),{espace:6,contour:BLANC,ep:16});
      texte('PÊCHE',F,H*.64,64,H1,P('encre','#c2410c'),{espace:16,contour:BLANC,ep:8});
    },
    fuze(){ // pêche et hibiscus, bandeau sombre, FUZE TEA blanc
      rect(degrade('fond',0,0,0,H,[[0,'#ffb88a'],[1,'#ef6f5e']]),0,0,W,H);
      for(let i=0;i<7;i++){const cx=h()*W,cy=H*(.55+h()*.35),r=(70+h()*50)*k;x.save();x.translate(cx,cy);x.rotate(h()*TAU);
        for(let p=0;p<5;p++){x.rotate(TAU/5);ovale(P('fond','#d6246e'),r*.55,0,r*.6,r*.42)}rond(P('encre','#8a0f3f'),0,0,r*.2);x.restore()}
      rect(P('encre','#1b1b1b'),0,H*.12,W,H*.33);
      texte('FUZE',F,H*.235,210,ANT,BLANC,{espace:16});
      texte('TEA',F,H*.375,110,ANT,P('encre','#ffb88a'),{espace:30});
      texte('PÊCHE · HIBISCUS',F,H*.52,48,H1,P('encre','#1b1b1b'),{espace:10});
    },
    arizona(){ // vert d'eau, branches de cerisier, AriZona brun
      rect(degrade('fond',0,0,0,H,[[0,'#bdeee0'],[1,'#58b89e']]),0,0,W,H);
      const branche=(x0,y0,a,l)=>{let X=x0,Y=y0;const fleurs=[];x.strokeStyle=P('encre','#6b4226');x.lineCap='round';
        for(let i=0;i<8;i++){const X2=X+Math.cos(a)*l/8,Y2=Y+Math.sin(a)*l/8;x.lineWidth=(12-i)*k;x.beginPath();x.moveTo(X,Y);x.lineTo(X2,Y2);x.stroke();
          if(i%2)fleurs.push([X2+(h()-.5)*50*k,Y2+(h()-.5)*50*k,(26+h()*18)*k]);
          if(i===3){x.lineWidth=5*k;x.beginPath();x.moveTo(X2,Y2);x.lineTo(X2+Math.cos(a+.9)*l/5,Y2+Math.sin(a+.9)*l/5);x.stroke();fleurs.push([X2+Math.cos(a+.9)*l/5,Y2+Math.sin(a+.9)*l/5,30*k])}
          X=X2;Y=Y2;a+=(h()-.5)*.6}
        fleurs.forEach(([fx,fy,r])=>{x.save();x.translate(fx,fy);x.rotate(h()*TAU);for(let p=0;p<5;p++){x.rotate(TAU/5);ovale(P('blanc','#f7b6cc'),r*.6,0,r*.55,r*.36)}rond(P('encre','#d9487a'),0,0,r*.22);x.restore()})};
      branche(F-700*k,H*.1,.5,900*k);branche(F+900*k,H*.95,-2.4,800*k);branche(F+200*k,H*.92,-1.2,500*k);
      texte('AriZona',F,H*.4,210,"700 # Georgia,'Times New Roman',serif",P('encre','#5a3218'),{contour:P('blanc','#fff8e6'),ep:16,max:760});
      texte('GREEN TEA',F,H*.55,64,H1,P('encre','#5a3218'),{espace:12});
      texte('with Ginseng and Honey',F,H*.63,36,"italic 400 # 'Hanken Grotesk',sans-serif",P('encre','#5a3218'));
    },
    oasis(){ // jaune orangé, fruits tropicaux, logo vert à feuilles
      rect(degrade('fond',0,0,0,H,[[0,'#ffe14d'],[1,'#ff8a00']]),0,0,W,H);
      const fruit=(cx,cy,r,c1,c2)=>{rond(radial('fond',cx-r*.35,cy-r*.35,r*1.4,[[0,c1],[1,c2]]),cx,cy,r);rond(P('blanc','#ffffff'),cx-r*.4,cy-r*.4,r*.14)};
      [[F-520,.72,150,'#ffd36b','#ff7a00'],[F+500,.74,170,'#ff9e9e','#d81f3c'],[F-140,.86,120,'#c8f07a','#3e9b2f'],[F+860,.3,140,'#ffe680','#f29d00'],[F-860,.3,130,'#ffb3d1','#b3125e']].forEach(([a,bb,r,c1,c2])=>fruit(a*k,bb*H,r*k,c1,c2));
      for(const s of[-1,1])ovale(P('fond','#2f9e3e'),F+s*150*k,H*.24,120*k,40*k,s*.5);
      texte('Oasis',F,H*.4,280,"800 # 'Hanken Grotesk',sans-serif",P('encre','#1f8a3c'),{contour:BLANC,ep:30,relief:[P('encre','#0f5a24'),20],max:760});
      texte('TROPICAL',F,H*.56,64,H1,P('encre','#1f8a3c'),{espace:14,contour:BLANC,ep:10});
    },
    redbull(){ // damier alu et bleu, soleil jaune, deux taureaux rouges
      const bleu=P('encre','#22398a'), arg=P('argent','#dfe2e8'), cols=8, pas=W/cols;
      rect(bleu,0,0,W,H);for(let i=0;i<cols;i++)for(let j=0;j<2;j++)if((i+j)%2)rect(arg,i*pas,j*H/2,pas,H/2);
      rect(arg,F-300*k,H*.12,600*k,H*.76);
      const s=21*k;rond(P('encre','#ffc20e'),F,H*.36,5.4*s);
      for(const sens of[1,-1]){x.save();x.translate(F,H*.36);x.scale(sens*s,s);x.translate(-18,-12.3);x.fillStyle=P('encre','#db0a40');x.fill(LOGO_TAUREAU);x.restore()}
      texte('Red Bull',F,H*.6,150,ANT,P('encre','#db0a40'),{espace:2});
      texte('ENERGY DRINK',F,H*.72,46,H1,bleu,{espace:12});
    }
    })[b.id]();

    // l'encre monte sur l'épaule et le col (un peu plus sombre là où le métal est étiré) ; seul le bord du bas reste en alu nu
    if(mode==='c'){const o=x.createLinearGradient(0,0,0,H*.1);o.addColorStop(0,'rgba(0,0,0,.28)');o.addColorStop(1,'rgba(0,0,0,0)');rect(o,0,0,W,H*.1)}
    rect(ALU,0,H*.985,W,H*.02);
    const ink=P('blanc','#ffffff'), sombre=b.clair?P('encre','#1a1a1a'):ink;
    texte(b.cl,F,H*.89,46,H1,sombre);
    // le dos : mentions en petit texte imprimé, tableau sans fond, code-barres dans son cadre blanc, logo de tri
    const dx=W*.9, bw=190*k;
    texte('INGRÉDIENTS',dx,H*.17,20,H1,sombre,{espace:3});
    x.fillStyle=sombre;for(let i=0;i<7;i++){const l=bw*(.7+.3*((i*37)%10)/10);x.fillRect(dx-bw/2,H*.2+i*H*.022,l,3*k)}
    x.strokeStyle=sombre;x.lineWidth=2*k;x.strokeRect(dx-bw/2,H*.38,bw,H*.16);
    for(let i=1;i<6;i++){x.fillRect(dx-bw/2,H*.38+i*H*.16/6,bw,1.5*k);x.fillRect(dx-bw/2+8*k,H*.38+(i-.55)*H*.16/6,bw*.45,2.5*k);x.fillRect(dx+bw*.25,H*.38+(i-.55)*H*.16/6,bw*.2,2.5*k)}
    rect(P('blanc','#ffffff'),dx-bw*.38,H*.6,bw*.76,H*.14);
    let g2=11;x.fillStyle=P('encre','#1a1210');for(let xx=dx-bw*.38+10*k;xx<dx+bw*.38-10*k;){const e=(1+(g2=(g2*7+3)%11)%4)*1.8*k;x.fillRect(xx,H*.615,e,H*.1);xx+=e+(1+g2%3)*2*k}
    x.save();x.translate(dx,H*.81);x.strokeStyle=sombre;x.lineWidth=4*k;for(let a=0;a<3;a++){x.rotate(TAU/3);x.beginPath();x.moveTo(-18*k,-14*k);x.lineTo(18*k,-14*k);x.lineTo(10*k,-22*k);x.stroke()}x.restore();
    texte('À servir bien frais · Canette recyclable',W*.8,H*.5,24,"400 # 'Hanken Grotesk',sans-serif",sombre,{ang:-Math.PI/2,espace:1});
    const t=new T.CanvasTexture(c);if(mode==='c')t.encoding=T.sRGBEncoding;t.anisotropy=R.capabilities.getMaxAnisotropy();return t;
  };
  const W=petit()?1024:1536;
  return {c:faire('c',W),m:faire('m',512)};
}

const cadre=new T.Group(); S.add(cadre);
const boites=[];
let nappeGouttes=null;
function canette(p,etq){
  const g=new T.Group();
  const mat=new T.MeshPhysicalMaterial({map:etq.c,metalnessMap:etq.m,roughnessMap:etq.m,metalness:1,roughness:1,
    clearcoat:1,clearcoatRoughness:1,clearcoatRoughnessMap:nappeGouttes.givre,clearcoatNormalMap:nappeGouttes.relief,clearcoatNormalScale:new T.Vector2(.26,.26)});
  g.add(new T.Mesh(corpsGeo,mat),new T.Mesh(fondGeo,aluMat),new T.Mesh(hautGeo,aluCouvercle));
  const a=new T.Mesh(anneauGeo,alu);a.rotation.y=.35;g.add(a,new T.Mesh(rivetGeo,alu),new T.Mesh(decoupeGeo,aluMat));
  if(p.forme) g.scale.set(p.forme[0],p.forme[1],p.forme[0]);
  const pivot=new T.Group(); pivot.add(g); cadre.add(pivot);
  pivot.userData={mat,g,phase:Math.random()*TAU,tour:Math.random()*TAU};
  return pivot;
}

/* ---------- placement en arc ---------- */
let cur=0, vise=0, entree=calme?1:0;
const fx={ouvert:false,j:-1,aw:0}, F={x:0,y:0,z:1.3,s:1};
const mel=(a,b,t)=>a+(b-a)*t, doux3=v=>v<.5?4*v*v*v:1-Math.pow(-2*v+2,3)/2;
const lisse=v=>{v=Math.max(0,Math.min(1,v));return 1-Math.pow(1-v,3)};
const pos={pas:1.5,rec:.6,leve:.06,taille:.78,haut:0};
function place(t,dt=0){
  boites.forEach((b,j)=>{
    let rel=j-cur; rel=((rel%PLACES)+PLACES*1.5)%PLACES-PLACES/2;   // de -6 à +6
    const a=Math.abs(rel), s=Math.sign(rel), u=b.userData;
    const x=s*(a*pos.pas-Math.max(0,a-1)*a*.06*pos.pas);
    const z=1.3-Math.pow(a,1.15)*pos.rec;
    const y=pos.haut+Math.min(a,1)*pos.leve+Math.sin(j*1.7)*.18*Math.min(a,1)+(calme?0:Math.sin(t*.0011+u.phase)*.05);
    const e=lisse(entree*1.8-a*.16);                              // arrivée : les canettes montent l'une après l'autre
    b.position.set(x,y-(1-e)*5,z);
    const avant=Math.max(0,1-a);                                  // 1 pour la canette du milieu
    b.rotation.z=.2*avant+(1-avant)*(Math.sin(j*2.3)*.28-.06*s)+(1-e)*1.4*(s||1);
    b.rotation.x=.18*avant-(1-avant)*.32;
    // les canettes de côté tournent doucement sur elles-mêmes ; celle du milieu revient face au public
    if(!calme) u.tour+=dt*.35*(1-avant);
    const face=Math.round(u.tour/TAU)*TAU+(calme?0:Math.sin(t*.0006+u.phase)*.3);
    u.g.rotation.y=u.tour+(face-u.tour)*lisse(avant*1.15)-rel*.5;
    b.scale.setScalar(pos.taille*(.92+.2*avant));
    const vue=Math.max(0,1-Math.max(0,a-5)/.8);
    b.visible=vue>0;
    let sombre=Math.min(1,a/1.1);
    // fiche ouverte : la canette choisie glisse à gauche et grandit, les autres tombent dans le noir
    const k=doux3(u.fl||0), loin=doux3(fx.aw)*(1-k);
    if(k>0){
      b.position.set(mel(b.position.x,F.x,k),mel(b.position.y,F.y,k),mel(b.position.z,F.z,k));
      b.rotation.z=mel(b.rotation.z,.07,k); b.rotation.x=mel(b.rotation.x,.08,k);
      u.g.rotation.y=mel(u.g.rotation.y,u.spin,k); b.scale.setScalar(mel(b.scale.x,F.s,k));
      sombre*=1-k; b.visible=true;
    }
    if(loin>0){b.position.y-=loin*3.6;b.position.z-=loin*1.2;b.rotation.z+=loin*.6*(s||1);sombre=Math.max(sombre,loin);if(loin>.98)b.visible=false}
    u.mat.envMapIntensity=1.25-.95*sombre; u.mat.color.setScalar(1-.78*sombre);
  });
}

/* ---------- défilement ---------- */
let st=null;
// Le carrousel tourne sans fin : la page qui défile fait avancer d'un cran par boisson, et les flèches,
// les traits et le doigt ajoutent des crans en plus, dans un sens ou dans l'autre. Après la 11e revient la 1re.
const mod=(n,m)=>((n%m)+m)%m;
let defil=0, decal=0;
const vers=()=>{vise=defil+decal};
const tourner=d=>{decal+=d;vers()};
const versIndex=i=>{let d=mod(i-Math.round(vise),N);if(d>N/2)d-=N;tourner(d)};   // le plus court chemin
if(window.gsap&&window.ScrollTrigger&&!calme){
  gsap.registerPlugin(ScrollTrigger);
  st=ScrollTrigger.create({trigger:zone,start:'top top',end:()=>'+='+innerHeight*.75*(N-1),pin:true,invalidateOnRefresh:true,
    snap:{snapTo:1/(N-1),duration:{min:.25,max:.7},delay:.12,ease:'power2.inOut'},
    onUpdate(s){defil=s.progress*(N-1);vers()}});
}
$('.b3-avant').addEventListener('click',()=>tourner(-1));
$('.b3-apres').addEventListener('click',()=>tourner(1));
choix.addEventListener('click',e=>{const b=e.target.closest('button');if(b) versIndex(+b.dataset.i)});
choix.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;e.preventDefault();tourner(d);traits[mod(Math.round(vise),N)].focus()});

/* la souris penche un peu la scène ; sur téléphone, on peut aussi glisser le doigt de côté */
const souris={x:0,y:0,vx:0,vy:0};
if(!calme) zone.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=zone.getBoundingClientRect();souris.vx=(e.clientX-r.left)/r.width*2-1;souris.vy=(e.clientY-r.top)/r.height*2-1});
{let x0=null,y0=0;
 zone.addEventListener('touchstart',e=>{const t=e.touches[0];x0=t.clientX;y0=t.clientY},{passive:true});
 zone.addEventListener('touchend',e=>{if(x0==null)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;
   if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5) tourner(dx<0?1:-1)},{passive:true});}
if(!calme&&window.gsap){
  const go=()=>gsap.to({v:0},{v:1,duration:1.9,ease:'none',onUpdate(){entree=this.targets()[0].v}});
  if(window.ScrollTrigger) ScrollTrigger.create({trigger:zone,start:'top 65%',once:true,onEnter:go}); else go();
} else entree=1;

/* ---------- la fiche d'une boisson ----------
   Un clic sur la canette du milieu (ou sur « La fiche ») l'amène à gauche en grand ; à droite
   s'ouvrent les sucres, les valeurs nutritionnelles, les ingrédients et les allergènes. */
const fr=(n,d=1)=>Number(n||0).toLocaleString('fr-FR',{maximumFractionDigits:d});
const ccl=p=>parseFloat(p.cl);
const fond=document.createElement('p');fond.className='b3-fond-nom';fond.setAttribute('aria-hidden','true');$('.b3-scene').prepend(fond);
// le décor de la fiche (mise en page de Noah) : fond brun et grand rond sable derrière la canette
const decor=document.createElement('div');decor.className='b3-decor';decor.setAttribute('aria-hidden','true');decor.innerHTML='<i></i>';$('.b3-scene').prepend(decor);
const voirBtn=document.createElement('button');voirBtn.type='button';voirBtn.className='b3-voir';voirBtn.textContent='La fiche';btn.after(voirBtn);
const fiche=document.createElement('div');fiche.className='b3-fiche';fiche.hidden=true;fiche.setAttribute('role','dialog');fiche.setAttribute('aria-modal','true');fiche.setAttribute('aria-labelledby','b3f-titre');
fiche.innerHTML=`<button class="b3f-fermer" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg>Toutes les boissons</button>
  <div class="b3f-nav"><button type="button" class="b3f-prec" aria-label="Boisson précédente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg><span></span></button><button type="button" class="b3f-suiv" aria-label="Boisson suivante"><span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg></button></div>
  <div class="b3f-cote"><article class="b3f-panneau" tabindex="-1"><div class="b3f-espace" aria-hidden="true"></div><div class="b3f-contenu"></div></article>
  <div class="b3f-barre"><span class="b3f-prix">Prix à confirmer</span><button class="b3f-commande" type="button">Je commande</button></div></div>`;
document.body.append(fiche);
const panneau=fiche.querySelector('.b3f-panneau'),contenu=fiche.querySelector('.b3f-contenu'),cote=fiche.querySelector('.b3f-cote');
// le grand nom remplit la largeur de la partie gauche (en haut sur téléphone), plus petit s'il est long
function ajusterNom(){
  const tel=innerWidth<700, large=tel?innerWidth*.92:(innerWidth-cote.offsetWidth)*.86, max=tel?84:Math.min(150,innerHeight*.155);
  fond.style.fontSize='100px'; const w=fond.firstChild?fond.firstChild.offsetWidth||1:1; fond.style.fontSize=Math.min(max,100*large/w).toFixed(1)+'px';
}
addEventListener('resize',()=>{if(fx.ouvert)ajusterNom()});
// sur téléphone, le panneau qui remonte couvre la canette : les flèches s'effacent
panneau.addEventListener('scroll',()=>fiche.classList.toggle('b3f-deplie',innerWidth<700&&panneau.scrollTop>fiche.querySelector('.b3f-espace').offsetHeight*.45),{passive:true});
function remplir(i){
  const p=BOISSONS[i],f=INFOS[p.id]||{},cl=ccl(p),parCan=f.suc*cl/10,cubes=Math.round(parCan/5);
  const edul=/édulcorant/.test(f.ingr||''),reperes=[f.gaz?'Gazeuse':'Plate',f.the?'Au thé':'',f.jus||'',f.caf?'Avec caféine':'',edul?'Avec édulcorants':'Sans édulcorant'].filter(Boolean);
  contenu.style.setProperty('--c',p.lueur);fiche.style.setProperty('--c',p.lueur);
  const can=v=>v*cl/10, fc=v=>fr(v,v<1?2:v<10?1:0);
  const ligne=(n,v,sous)=>`<tr${sous?' class="sous"':''}><th scope="row">${n}</th><td>${fr(v||0,2)} g</td><td>${fc(can(v||0))} g</td></tr>`;
  contenu.innerHTML=`<p class="b3f-sur">Boisson fraîche · canette ${p.cl}</p>
    <div class="b3f-titre"><h2 class="b3f-nom" id="b3f-titre">${p.nom}</h2><p class="b3f-type">${p.type}</p></div>
    <ul class="b3f-reperes">${reperes.map(r=>`<li>${r}</li>`).join('')}</ul>
    <section class="b3f-sucre" aria-label="Sucres"><div class="b3f-gros"><b>${fr(parCan,0)}<small> g</small></b><p><strong>de sucres dans la canette</strong><span>soit ${fr(f.suc)} g pour 100 ml</span></p></div>
      <div class="b3f-cubes"><span aria-hidden="true">${'<i></i>'.repeat(cubes)}</span><em><span class="b3f-long">environ</span><span class="b3f-court" aria-hidden="true">≈</span> ${cubes} morceau${cubes>1?'x':''}</em></div></section>
    <section class="b3f-bloc"><table><thead><tr><th scope="col"><h3>Valeurs nutritionnelles</h3></th><th scope="col">100 ml</th><th scope="col">${p.cl}</th></tr></thead>
      <tbody><tr><th scope="row">Énergie</th><td>${f.kcal} kcal</td><td>${fr(can(f.kcal),0)} kcal</td></tr>${ligne('Matières grasses',f.mg)}${ligne('dont acides gras saturés',0,1)}${ligne('Glucides',f.glu)}${ligne('dont sucres',f.suc,1)}${ligne('Protéines',f.pro)}${ligne('Sel',f.sel)}</tbody></table>
      ${f.caf?`<p class="b3f-caf">Caféine : ${f.caf}</p>`:''}</section>
    <section class="b3f-bloc"><h3>Ingrédients</h3><p>${f.ingr||'À compléter.'}</p></section>
    <p class="b3f-ok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>Aucun des 14 allergènes majeurs</p>
    ${f.alerte?`<p class="b3f-alerte">${f.alerte}</p>`:''}
    <p class="b3f-source">Valeurs relevées sur les fiches techniques des marques, à vérifier sur les canettes livrées.</p>`;
  fiche.querySelector('.b3f-commande').dataset.ajout='boissons:'+p.nom;
  fond.innerHTML=`<span>${p.nom}</span>`; ajusterNom();
  const nm=k=>BOISSONS[mod(i+k,N)].nom;
  fiche.querySelector('.b3f-prec span').textContent=nm(-1);fiche.querySelector('.b3f-suiv span').textContent=nm(1);
  fiche.querySelector('.b3f-prec').setAttribute('aria-label','Boisson précédente : '+nm(-1));fiche.querySelector('.b3f-suiv').setAttribute('aria-label','Boisson suivante : '+nm(1));
}
function apparaitre(direct){
  if(!window.gsap||calme) return;
  const els=contenu.children;
  gsap.fromTo(els,{y:26,opacity:0},{y:0,opacity:1,duration:.7,ease:'expo.out',stagger:.05,delay:direct?0:.45,overwrite:true});
  gsap.fromTo(contenu.querySelectorAll('.b3f-cubes i'),{scale:0,rotate:-30},{scale:1,rotate:0,duration:.5,ease:'back.out(2.4)',stagger:.06,delay:direct?.25:.9});
}
// la canette de la fiche se place en coordonnées d'écran, comme sur la maquette de Noah :
// au milieu de la partie gauche sur ordinateur, en haut sur téléphone, toujours entière dans l'image
const ray=new T.Raycaster(),v3=new T.Vector3(),v4=new T.Vector3();
const versEcran=(x,y,r)=>{v4.set(x,y,1.3).project(C);return r.top+(1-v4.y)/2*r.height};
function cible(){
  const r=toile.getBoundingClientRect(),tel=innerWidth<700;
  const cx=tel?innerWidth/2:(innerWidth-cote.offsetWidth)/2;
  let cy=r.top+r.height*(tel?.27:.53), h=r.height*(tel?.3:.64);
  const haut=Math.max(r.top+8,tel?60:0), bas=tel?r.top+r.height*.44-6:r.bottom-8;
  h=Math.min(h,bas-haut); cy=Math.min(Math.max(cy,haut+h/2),bas-h/2);
  v3.set((cx-r.left)/r.width*2-1,-((cy-r.top)/r.height*2-1),.5).unproject(C).sub(C.position).normalize();
  const t=(1.3-C.position.z)/v3.z; F.x=C.position.x+v3.x*t; F.y=C.position.y+v3.y*t; F.z=1.3;
  F.s=h/Math.max(1,versEcran(F.x,F.y-1.26,r)-versEcran(F.x,F.y+1.24,r));   // la canette fait 2,5 de haut
}
let retour=null, pousse=false;
function ouvrir(j){
  if(fx.ouvert) return; const u=boites[j].userData;
  retour=document.activeElement; fx.ouvert=true; fx.j=j; u.spin=u.g.rotation.y; u.face=Math.round(u.spin/TAU)*TAU;
  // la scène se cale en haut de l'écran (hors de la zone épinglée, la boisson montrée ne change pas)
  if(st){const y=Math.min(Math.max(scrollY,st.start),st.end);if(Math.abs(y-scrollY)>1)scrollTo(0,y)}
  else{const top=zone.getBoundingClientRect().top;if(Math.abs(top)>1)scrollTo(0,scrollY+top)}
  fiche.hidden=false; remplir(j%N); zone.classList.add('b3-en-fiche'); document.documentElement.classList.add('b3-fiche-ouverte');
  if(window.gsap&&!calme){gsap.fromTo(cote,{xPercent:innerWidth<700?0:105,yPercent:innerWidth<700?105:0},{xPercent:0,yPercent:0,duration:.95,ease:'expo.out',delay:.18});
    gsap.fromTo(fiche.querySelectorAll('.b3f-fermer,.b3f-nav'),{opacity:0,y:12},{opacity:1,y:0,duration:.6,delay:.6,stagger:.08,ease:'power2.out'})}
  apparaitre(); panneau.scrollTop=0;
  history.pushState({b3:BOISSONS[j%N].id},'','#boisson-'+BOISSONS[j%N].id); pousse=true;
  setTimeout(()=>fiche.querySelector('.b3f-fermer').focus({preventScroll:true}),50); lancer();
}
function fermer(parHistorique){
  if(!fx.ouvert) return; fx.ouvert=false;
  zone.classList.remove('b3-en-fiche'); document.documentElement.classList.remove('b3-fiche-ouverte');
  const fin=()=>{if(!fx.ouvert)fiche.hidden=true};
  if(window.gsap&&!calme){gsap.to(cote,{xPercent:innerWidth<700?0:105,yPercent:innerWidth<700?105:0,duration:.6,ease:'power3.in',onComplete:fin});gsap.to(fiche.querySelectorAll('.b3f-fermer,.b3f-nav'),{opacity:0,duration:.3})} else fin();
  if(pousse&&!parHistorique){pousse=false;history.back()} else pousse=false;
  if(retour&&retour.focus) retour.focus({preventScroll:true});
}
function voisin(d){
  tourner(d); const j=mod(Math.round(vise),N), u=boites[j].userData; u.spin=u.g.rotation.y; u.face=Math.round(u.spin/TAU)*TAU; fx.j=j; remplir(j); apparaitre(true); panneau.scrollTop=0;
  history.replaceState({b3:BOISSONS[j].id},'','#boisson-'+BOISSONS[j].id);
}
addEventListener('popstate',()=>{if(fx.ouvert)fermer(true)});
voirBtn.addEventListener('click',()=>ouvrir(mod(Math.round(vise),N)));
fiche.querySelector('.b3f-fermer').addEventListener('click',()=>fermer());
fiche.querySelector('.b3f-prec').addEventListener('click',()=>voisin(-1));
fiche.querySelector('.b3f-suiv').addEventListener('click',()=>voisin(1));
fiche.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();fermer()}
  else if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!e.target.closest('.b3f-panneau')){e.preventDefault();voisin(e.key==='ArrowLeft'?-1:1)}
  else if(e.key==='Tab'){const f=[...fiche.querySelectorAll('button,[href],[tabindex]:not([tabindex="-1"])')].filter(x=>x.offsetParent!==null),a=f[0],z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
});
// la page ne défile pas sous la fiche : la molette fait défiler le panneau
fiche.addEventListener('wheel',e=>{e.preventDefault();panneau.scrollTop+=e.deltaY},{passive:false});
fiche.addEventListener('touchmove',e=>{if(!e.target.closest('.b3f-panneau'))e.preventDefault()},{passive:false});
// glisser à gauche fait tourner la canette
{let x=null;
 fiche.addEventListener('pointerdown',e=>{if(e.target.closest('button,.b3f-contenu,.b3f-barre'))return;x=e.clientX;fx.glisse=true;fiche.setPointerCapture(e.pointerId)});
 fiche.addEventListener('pointermove',e=>{if(x==null)return;const u=boites[fx.j].userData;u.spin+=(e.clientX-x)*.012;x=e.clientX});
 const fin=()=>{if(x!=null&&fx.j>=0){const u=boites[fx.j].userData;u.face=u.spin}x=null;fx.glisse=false};fiche.addEventListener('pointerup',fin);fiche.addEventListener('pointercancel',fin);}
// un clic sur une canette : celle du milieu ouvre sa fiche, une autre vient au milieu
$('.b3-vue').addEventListener('click',e=>{
  if(e.target.closest('button')||fx.ouvert||!pret) return;
  const r=toile.getBoundingClientRect(); ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-((e.clientY-r.top)/r.height*2-1)},C);
  const hit=ray.intersectObjects(boites.filter(b=>b.visible),true)[0]; if(!hit) return;
  let o=hit.object; while(o&&!boites.includes(o)) o=o.parent; if(!o) return;
  const j=boites.indexOf(o), i=mod(Math.round(vise),N);
  if(j%N===i) ouvrir(j); else versIndex(j%N);
});

/* ---------- taille ---------- */
function taille(){
  // la toile couvre toute la scène (la canette de la fiche peut aller partout), mais le carrousel
  // garde son cadrage : il est calculé pour la zone des canettes, au-dessus du nom
  const sc=zone.querySelector('.b3-scene'),vue=$('.b3-vue');
  const w=Math.max(1,sc.clientWidth),H=Math.max(1,sc.clientHeight),y0=vue.offsetTop-vue.offsetHeight*.08,h=Math.max(1,vue.offsetHeight*1.08),asp=w/h;
  toile.style.top=-vue.offsetTop+'px'; toile.style.height=H+'px';
  R.setSize(w,H,false); C.aspect=asp;
  // on recule la caméra juste ce qu'il faut pour que la canette du milieu remplisse la hauteur
  const tel=innerWidth<700||asp<.8; C.fov=tel?30:24; pos.pas=tel?1.1:1.5; pos.rec=tel?.7:.6; pos.taille=.8;
  const tg=2*Math.tan(C.fov*Math.PI/360), d=Math.max(2.75/tg,(tel?3.3:5)/(asp*tg));
  C.position.set(0,.5*d/10,1.3+d); C.lookAt(0,.05,1.3-d*.2);
  C.setViewOffset(w,h,0,-y0,w,H); C.updateProjectionMatrix();
}
addEventListener('resize',taille);

/* ---------- boucle, seulement quand la section est à l'écran ---------- */
let vu=false, pret=false, t0=0, fige=false;
const lc=new T.Color();
function image(t){
  const dt=Math.min(.05,(t-t0)/1000||.016); t0=t;
  cur+=(vise-cur)*(1-Math.exp(-dt*(calme?30:6)));
  const i=mod(Math.round(cur),N);
  texte(i);
  lc.set(BOISSONS[i].lueur); lueur.color.lerp(lc,.06); lueur.intensity+=(2.2-lueur.intensity)*.05;
  souris.x+=(souris.vx-souris.x)*.05; souris.y+=(souris.vy-souris.y)*.05;
  // avancée de la fiche (aller et retour à vitesse constante, la courbe est appliquée au placement)
  const vit=calme?99:1/.95;
  boites.forEach((b,j)=>{const u=b.userData,c=fx.ouvert&&j===fx.j?1:0;u.fl=Math.max(0,Math.min(1,(u.fl||0)+(c?1:-1)*dt*vit));if(c&&!fx.glisse&&!calme)u.spin+=((u.face??u.spin)+Math.sin(t*.0006)*.55-u.spin)*(1-Math.exp(-dt*1.6))});
  fx.aw=Math.max(0,Math.min(1,fx.aw+(fx.ouvert?1:-1)*dt*vit*1.1));
  if(fx.aw>0) cible();
  cadre.rotation.y=souris.x*.07*(1-fx.aw); cadre.rotation.x=souris.y*.04*(1-fx.aw);
  place(t,dt); R.render(S,C);
}
function boucle(t){if(!vu||!pret||fige) return; requestAnimationFrame(boucle); image(t)}
function lancer(){if(vu&&pret){taille();t0=performance.now();requestAnimationFrame(boucle)}}
new IntersectionObserver(([e])=>{vu=e.isIntersecting;lancer()},{rootMargin:'150px'}).observe(zone);

async function preparer(){
  texte(0,true);
  try{await Promise.all(['800 60px "Hanken Grotesk"','400 60px "Anton"','400 60px "Gajraj One"','500 60px "WindSong"'].map(f=>document.fonts.load(f)))}catch{}
  nappeGouttes=gouttes();
  const etq=BOISSONS.map(etiquette);
  for(let j=0;j<PLACES;j++) boites.push(canette(BOISSONS[j%N],etq[j%N]));
  R.compile(S,C); pret=true; zone.classList.add('pret'); lancer();
}
preparer();
// pour les captures : figer la boucle et rendre une image précise
window.__b3={etiquettes:()=>boites.slice(0,N).map(b=>b.userData.mat.map.image.toDataURL('image/jpeg',.85)),figer(){fige=true;entree=1},aller(i){vise=cur=i},image(t){taille();lueur.intensity=2.2;image(t)}};
})();
