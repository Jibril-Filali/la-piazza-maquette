/* Les boissons en 3D (accueil) : un carrousel de canettes posées en arc, celle du milieu en avant
   avec son nom en très grand dessous. On fait défiler la page pour passer d'une canette à l'autre ;
   les flèches et le sélecteur du bas font la même chose.
   Les canettes sont modélisées ici avec three.js (profil d'une canette 33 cl fine : fond bombé,
   bord roulé, opercule et anneau) et éclairées par un petit studio de bandes lumineuses.
   Les étiquettes sont dessinées en code (aucun modèle ni image téléchargés).
   Ces canettes tiennent la place des vraies photos : dès qu'une boisson a sa photo dans photos.js,
   la photo est montrée à la place de son modèle, sans rien changer d'autre. */
(()=>{
const zone=document.getElementById('boissons3d'); if(!zone||!window.THREE) return;
const T=THREE, TAU=Math.PI*2, calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
const petit=()=>innerWidth<700;

/* Les boissons de La Piazza (liste donnée par le restaurant). */
const BOISSONS=[
  {id:'coca',nom:'Coca-Cola',type:'Original',lueur:'#f40009',cl:'33 cl',col:.085,bas:.03},
  {id:'fanta',nom:'Fanta',type:'Orange',lueur:'#ff8a00',cl:'33 cl'},
  {id:'orangina',nom:'Orangina',type:'Avec pulpe',lueur:'#ffa31a',cl:'33 cl'},
  {id:'schweppes',nom:'Schweppes',type:'Agrumes',lueur:'#ff6a3d',cl:'33 cl'},
  {id:'sprite',nom:'Sprite',type:'Citron, citron vert',lueur:'#00c95a',cl:'33 cl'},
  {id:'sevenup',nom:'7Up',type:'Citron',lueur:'#2fd16a',cl:'33 cl'},
  {id:'lipton',nom:'Lipton Ice Tea',type:'Pêche',lueur:'#ffc400',cl:'33 cl',clair:true},
  {id:'fuze',nom:'Fuze Tea',type:'Pêche intense',lueur:'#ff8f6b',cl:'33 cl',clair:true},
  {id:'arizona',nom:'Arizona',type:'Thé vert',lueur:'#4fd1ad',cl:'50 cl',forme:[1.08,1.12],clair:true,couvercle:0xd9b866},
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
  st.background=new T.Color(0x0b0b0c);
  const bande=(w,h,x,y,z,i,c=0xffffff)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,y*.3,0);st.add(m)};
  bande(14,5,0,9,1,2.2);                 // grande boîte à lumière au-dessus
  bande(1.3,14,-6.5,1,3.5,5,0xf2f6ff);   // bande froide à gauche
  bande(.9,14,6.5,1,2.5,3.6,0xfff0dc);   // bande chaude à droite
  bande(.5,12,-3.2,0,7,2.2);             // fine bande de face, côté gauche
  bande(.7,12,5,0,-7,2.8);               // contre-jour à droite
  bande(.7,12,-5,0,-7,2.2);              // contre-jour à gauche
  bande(16,3,0,-8,0,.25,0xffd9b8);       // sol légèrement chaud
  bande(9,7,0,1.5,11,.28,0xfff4ea);      // grand voile doux côté public : l'alu nu reste argenté de face
  S.environment=pm.fromScene(st,0).texture; pm.dispose();
}
const cle=new T.DirectionalLight(0xffffff,1.1); cle.position.set(-3,6,8); S.add(cle);
const lueur=new T.PointLight(0xff7a2e,0,12,1.6); lueur.position.set(0,-2.6,2.5); S.add(lueur);

/* ---------- la canette ----------
   Mesures d'une 33 cl fine (sleek) : 58 mm de diamètre pour 146 mm de haut, donc 1 unité = 58 mm.
   Les profils passent par des points relevés sur une vraie canette, puis sont lissés. */
const V=(r,y)=>new T.Vector2(r,y);
const lisseProfil=(pts,n)=>new T.SplineCurve(pts).getPoints(n);
const Y0=-1.15, Y1=1.15;                         // zone imprimée : de la base du corps au haut du col
const corpsGeo=(()=>{
  // corps droit, puis le long col conique en S doux (le métal y est rétreint en plusieurs passes)
  const p=[V(.5,Y0)]; for(let i=0;i<=44;i++){const t=i/44,s=t*t*t*(t*(t*6-15)+10);p.push(V(.5-.053*s,.9+t*(Y1-.9)))}
  const g=new T.LatheGeometry(p,192);
  g.rotateY(Math.PI);                            // la jointure de l'étiquette passe derrière
  const pos=g.attributes.position, uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setY(i,(pos.getY(i)-Y0)/(Y1-Y0)); return g})();
// le fond : arrondi du pied, anneau d'appui (45 mm), puis le dôme qui remonte au centre
const fondGeo=new T.LatheGeometry(lisseProfil([V(0,-1.082),V(.12,-1.09),V(.24,-1.112),V(.31,-1.145),V(.348,-1.19),V(.364,-1.232),V(.376,-1.256),V(.392,-1.263),V(.41,-1.258),V(.44,-1.24),V(.468,-1.214),V(.488,-1.188),V(.497,-1.168),V(.5,Y0)],70),128);
// le haut : bord serti (le double sertissage qui dépasse), sa paroi intérieure, la gorge, puis le panneau
const PANNEAU=1.166, RP=.35;
const hautGeo=new T.LatheGeometry(lisseProfil([V(.447,1.15),V(.449,1.172),V(.4535,1.195),V(.4552,1.212),V(.4515,1.2255),V(.4415,1.2322),V(.4295,1.2305),V(.4215,1.2195),V(.4165,1.2),V(.4095,1.176),V(.4005,1.156),V(.3925,1.1435),V(.3835,1.1425),V(.3765,1.15),V(.3715,1.1595),V(.3625,1.1652),V(RP,PANNEAU)],96),180);
const plaqueGeo=new T.CircleGeometry(RP,120); plaqueGeo.rotateX(-Math.PI/2); plaqueGeo.translate(0,PANNEAU,0);
// la languette (modèle « stay-on tab ») : bec arrondi au-dessus de l'ouverture, grand trou pour le doigt,
// fente en U autour du rivet ; vue de dessus, l'avant de la canette est vers le bas du dessin
const anneauGeo=(()=>{
  const s=new T.Shape();
  s.moveTo(0,-.128);
  s.bezierCurveTo(.062,-.128,.092,-.104,.094,-.062);
  s.lineTo(.114,.172);
  s.bezierCurveTo(.12,.252,.072,.278,0,.278);
  s.bezierCurveTo(-.072,.278,-.12,.252,-.114,.172);
  s.lineTo(-.094,-.062);
  s.bezierCurveTo(-.092,-.104,-.062,-.128,0,-.128);
  const doigt=new T.Path(); doigt.moveTo(0,.098); doigt.bezierCurveTo(.06,.098,.08,.12,.08,.165); doigt.bezierCurveTo(.08,.218,.05,.236,0,.236);
  doigt.bezierCurveTo(-.05,.236,-.08,.218,-.08,.165); doigt.bezierCurveTo(-.08,.12,-.06,.098,0,.098); s.holes.push(doigt);
  const fente=new T.Path(); fente.absarc(0,0,.064,Math.PI*1.1,Math.PI*1.9,false); fente.absarc(0,0,.05,Math.PI*1.9,Math.PI*1.1,true); fente.closePath(); s.holes.push(fente);
  const g=new T.ExtrudeGeometry(s,{depth:.005,bevelEnabled:true,bevelThickness:.0035,bevelSize:.005,bevelSegments:3,curveSegments:28});
  g.rotateX(-Math.PI/2); g.translate(0,PANNEAU+.0075,0); return g})();
// le rivet : petit dôme écrasé qui tient la languette
const rivetGeo=new T.LatheGeometry([V(0,.011),V(.014,.0105),V(.024,.008),V(.03,.004),V(.033,0)],32); rivetGeo.translate(0,PANNEAU+.012,0);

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

/* le panneau du couvercle, en relief : trait de découpe de l'ouverture, bourrelet embossé autour,
   creux sous la languette pour glisser le doigt, bosse du rivet et nervure près de la gorge.
   On dessine une carte de hauteurs, puis on en tire une carte de relief (vu de dessus, l'avant en bas). */
const reliefCouvercle=(()=>{
  const n=512, px=v=>(v/RP*.5+.5)*n;
  const ouverture=new T.CatmullRomCurve3([[0,.056],[.09,.065],[.158,.118],[.182,.198],[.158,.268],[.085,.304],[0,.313],[-.085,.304],[-.158,.268],[-.182,.198],[-.158,.118],[-.09,.065]]
    .map(([a,b])=>new T.Vector3(a,0,b)),true).getPoints(160);
  const trace=(x,pts,s=1)=>{x.beginPath();pts.forEach((p,i)=>{const X=px(p.x*s),Y=px((p.z-.19)*s+.19);i?x.lineTo(X,Y):x.moveTo(X,Y)});x.closePath()};
  const couche=(flou,dessin)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,n,n);
    x.fillStyle=x.strokeStyle='#fff';x.lineJoin='round';dessin(x);const d=x.getImageData(0,0,n,n).data,h=new Float32Array(n*n);for(let i=0;i<n*n;i++)h[i]=d[i*4]/255;
    // flou en boîte, deux passes dans chaque sens
    const t=new Float32Array(n*n);for(let p=0;p<2&&flou>0;p++){for(let y=0;y<n;y++){let s=0;for(let i=-flou;i<=flou;i++)s+=h[y*n+Math.min(n-1,Math.max(0,i))];
        for(let X=0;X<n;X++){t[y*n+X]=s/(2*flou+1);s+=h[y*n+Math.min(n-1,X+flou+1)]-h[y*n+Math.max(0,X-flou)]}}
      for(let X=0;X<n;X++){let s=0;for(let i=-flou;i<=flou;i++)s+=t[Math.min(n-1,Math.max(0,i))*n+X];
        for(let y=0;y<n;y++){h[y*n+X]=s/(2*flou+1);s+=t[Math.min(n-1,y+flou+1)*n+X]-t[Math.max(0,y-flou)*n+X]}}}
    return h};
  const decoupe=couche(1,x=>{x.lineWidth=3;trace(x,ouverture);x.stroke()});
  const bourrelet=couche(4,x=>{x.lineWidth=11;trace(x,ouverture,1.16);x.stroke()});
  const dedans=couche(3,x=>{trace(x,ouverture,.97);x.fill()});
  const rivet=couche(5,x=>{x.beginPath();x.arc(px(0),px(0),px(.058)-px(0),0,TAU);x.fill()});
  const doigt=couche(9,x=>{x.beginPath();x.ellipse(px(0),px(-.168),px(.1)-px(0),px(.068)-px(0),0,0,TAU);x.fill()});
  const nervure=couche(4,x=>{x.lineWidth=7;x.beginPath();x.arc(px(0),px(0),px(.322)-px(0),0,TAU);x.stroke()});
  const h=new Float32Array(n*n);for(let i=0;i<n*n;i++)h[i]=-1.1*decoupe[i]+.9*bourrelet[i]-.3*dedans[i]+.55*rivet[i]-.9*doigt[i]+.8*nervure[i];
  const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),im=x.createImageData(n,n),d=im.data,f=2.2;
  for(let y=0;y<n;y++)for(let X=0;X<n;X++){const H_=(a,b)=>h[Math.min(n-1,Math.max(0,b))*n+Math.min(n-1,Math.max(0,a))];
    let nx=-(H_(X+1,y)-H_(X-1,y))*f, ny=(H_(X,y+1)-H_(X,y-1))*f; const l=Math.hypot(nx,ny,1), k=(y*n+X)*4;
    d[k]=(nx/l*.5+.5)*255; d[k+1]=(ny/l*.5+.5)*255; d[k+2]=(1/l*.5+.5)*255; d[k+3]=255}
  x.putImageData(im,0,0); return new T.CanvasTexture(c)})();
// l'aluminium : nu et brossé sur le fond, verni et plus lisse sur le couvercle et la languette
const metaux={};
function metal(teinte=0xd2d5da){
  if(metaux[teinte]) return metaux[teinte];
  const m={
    languette:new T.MeshPhysicalMaterial({color:teinte,metalness:1,roughness:.2,clearcoat:.6,clearcoatRoughness:.12}),
    sertissage:new T.MeshPhysicalMaterial({color:teinte,metalness:1,roughness:.24,clearcoat:.4,clearcoatRoughness:.15}),
    panneau:new T.MeshPhysicalMaterial({color:teinte,metalness:1,roughness:.27,clearcoat:.3,clearcoatRoughness:.2,normalMap:reliefCouvercle,normalScale:new T.Vector2(1,1)}),
    fond:new T.MeshPhysicalMaterial({color:0xc6c9ce,metalness:1,roughness:.32})};
  return metaux[teinte]=m;
}

/* Étiquette : dessinée deux fois avec les mêmes formes, une fois en couleurs, une fois en
   « matières » (vert = rugosité, bleu = métal) pour que l'encre, le blanc et l'alu nu ne brillent pas pareil.
   Chaque marque a son dessin, refait d'après photos des canettes vendues en France (33 cl fine, 50 cl
   pour Arizona, 25 cl pour Red Bull). Les logos Coca-Cola et Red Bull viennent de Simple Icons (CC0) ;
   les marques restent à leurs propriétaires. L'avant de la canette est au milieu du dessin. */
const MAT={fond:[.3,.22],blanc:[.36,.04],encre:[.34,.18],alu:[.2,1],mat:[.6,.1],metal:[.2,.78]};
const LOGO_COCA=new Path2D(COCA_D), LOGO_TAUREAU=new Path2D(TAUREAU_D);
const LOGOS=window.LOGOS_BOISSONS||{}, chemins={};
const chemin=(nom,i,d)=>chemins[nom+i]||(chemins[nom+i]=new Path2D(d));
function etiquette(b){
  const faire=(mode,W)=>{
    // pixels carrés sur la canette : tour complet = π × 58 mm, hauteur imprimée = 2,3 × 58 mm
    const H=Math.round(W*.732), k=W/2048, F=W/2, X=v=>F+v*k;
    const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
    const mr=g=>`rgb(0,${Math.round(MAT[g][0]*255)},${Math.round(MAT[g][1]*255)})`;
    const P=(g,couleur)=>mode==='c'?couleur:mr(g);                       // une couleur, ou sa matière
    const degrade=(g,x0,y0,x1,y1,arrets)=>{if(mode!=='c')return mr(g);const d=x.createLinearGradient(x0,y0,x1,y1);arrets.forEach(([o,cc])=>d.addColorStop(o,cc));return d};
    const radial=(g,cx,cy,r,arrets)=>{if(mode!=='c')return mr(g);const d=x.createRadialGradient(cx,cy,0,cx,cy,r);arrets.forEach(([o,cc])=>d.addColorStop(o,cc));return d};
    let graine=b.nom.length*97; const h=()=>(graine=(graine*16807)%2147483647)/2147483647;
    const rect=(st,x0,y0,w,hh)=>{x.fillStyle=st;x.fillRect(x0,y0,w,hh)};
    const rond=(st,cx,cy,r)=>{x.fillStyle=st;x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill()};
    const ovale=(st,cx,cy,rx,ry,a=0)=>{x.fillStyle=st;x.beginPath();x.ellipse(cx,cy,rx,ry,a,0,TAU);x.fill()};
    const forme=(st,pts)=>{x.fillStyle=st;x.beginPath();pts.forEach(([a,bb],i)=>i?x.lineTo(a,bb):x.moveTo(a,bb));x.closePath();x.fill()};
    const pilule=(st,cx,cy,w,hh)=>{const r=hh/2;x.fillStyle=st;x.beginPath();x.moveTo(cx-w/2+r,cy-r);x.lineTo(cx+w/2-r,cy-r);x.arc(cx+w/2-r,cy,r,-Math.PI/2,Math.PI/2);x.lineTo(cx-w/2+r,cy+r);x.arc(cx-w/2+r,cy,r,Math.PI/2,Math.PI*1.5);x.fill()};
    // texte : options ang, penche, max (largeur), contour, ep, gras, relief [couleur, profondeur, dx, dy], espace, align
    const texte=(txt,cx,cy,taille,police,st,o={})=>{x.save();x.translate(cx,cy);x.rotate(o.ang||0);if(o.penche)x.transform(1,0,o.penche,1,0,0);
      x.font=police.replace('#',taille*k+'px');if('letterSpacing' in x)x.letterSpacing=(o.espace||0)*k+'px';x.textAlign=o.align||'center';x.textBaseline='middle';
      if(o.max){const w=x.measureText(txt).width;if(w>o.max*k){const s=o.max*k/w;x.scale(s,s)}}
      x.lineJoin='round';
      if(o.relief){const [rc,rd,rx=0,ry=1]=o.relief;x.fillStyle=x.strokeStyle=rc;x.lineWidth=(o.ep||0)*k;
        for(let i=rd;i>0;i-=1.5){x.fillText(txt,i*rx*k,i*ry*k);if(o.contour)x.strokeText(txt,i*rx*k,i*ry*k)}}
      if(o.contour){x.lineWidth=(o.ep||14)*k;x.strokeStyle=o.contour;x.strokeText(txt,0,0)}
      x.fillStyle=st;if(o.gras){x.lineWidth=o.gras*k;x.strokeStyle=st;x.strokeText(txt,0,0)}x.fillText(txt,0,0);x.restore()};
    // bulles imprimées : un disque à peine plus clair et un reflet en croissant, comme sur les vraies canettes
    const bulles=(n,st,y0,y1,rmin,rmax,trait,x0=0,x1=W)=>{for(let i=0;i<n;i++){const r=(rmin+h()*(rmax-rmin))*k,cx=x0+h()*(x1-x0),cy=y0*H+h()*(y1-y0)*H;
      if(!trait){rond(st,cx,cy,r);continue}
      x.save();x.globalAlpha=mode==='c'?.2:1;rond(mode==='c'?st:mr('fond'),cx,cy,r);x.globalAlpha=mode==='c'?.8:1;
      x.strokeStyle=mode==='c'?st:mr('blanc');x.lineWidth=Math.max(1.2,r*.16);x.beginPath();x.arc(cx,cy,r*.78,Math.PI*1.05,Math.PI*1.55);x.stroke();x.restore()}};
    // une feuille : longueur L le long de l'angle, demi-largeur l, nervures plus claires
    const feuille=(cx,cy,L,l,ang,c1,c2,veine)=>{x.save();x.translate(cx,cy);x.rotate(ang);
      x.fillStyle=degrade('fond',0,-l,L*.3,l,[[0,c1],[1,c2]]);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(L*.28,-l*1.05,L*.74,-l*.82,L,0);x.bezierCurveTo(L*.74,l*.82,L*.28,l*1.05,0,0);x.fill();
      if(veine){x.strokeStyle=P('fond',veine);x.lineCap='round';x.lineWidth=Math.max(1,l*.07);x.beginPath();x.moveTo(-L*.04,0);x.quadraticCurveTo(L*.5,-l*.1,L*.96,0);x.stroke();
        x.lineWidth=Math.max(1,l*.035);for(let i=1;i<7;i++){const t=i/7.5;for(const sg of[-1,1]){x.beginPath();x.moveTo(L*t,-l*.05*(1-t));x.quadraticCurveTo(L*(t+.07),sg*l*.42,L*(t+.16),sg*l*.7*(1-t*.55));x.stroke()}}}
      x.restore()};
    // une rondelle d'agrume : zeste, peau blanche, quartiers et petits grains de pulpe
    const agrume=(cx,cy,r,zest,peau,chair,coeur)=>{rond(P('fond',zest),cx,cy,r);rond(P('blanc',peau),cx,cy,r*.9);
      const n=11;for(let s=0;s<n;s++){const a0=s/n*TAU+.045,a1=(s+1)/n*TAU-.045,am=(a0+a1)/2;
        x.fillStyle=radial('fond',cx,cy,r*.84,[[0,coeur],[.6,chair],[1,chair]]);x.beginPath();x.moveTo(cx+Math.cos(am)*r*.07,cy+Math.sin(am)*r*.07);x.arc(cx,cy,r*.83,a0,a1);x.closePath();x.fill()}
      if(mode==='c'){x.save();x.globalAlpha=.35;for(let i=0;i<70;i++){const a=h()*TAU,d=r*(.18+h()*.6);ovale('#ffffff',cx+Math.cos(a)*d,cy+Math.sin(a)*d,r*.055,r*.013,a)}x.restore()}
      rond(P('blanc',peau),cx,cy,r*.07)};
    const peche=(cx,cy,r)=>{rond(radial('fond',cx-r*.38,cy-r*.38,r*1.55,[[0,'#ffe9a3'],[.3,'#ffbf52'],[.62,'#f4703a'],[1,'#b9302a']]),cx,cy,r);
      x.strokeStyle=P('fond','rgba(160,45,30,.5)');x.lineWidth=r*.05;x.beginPath();x.moveTo(cx+r*.12,cy-r*.96);x.quadraticCurveTo(cx-r*.38,cy-r*.1,cx+r*.04,cy+r*.9);x.stroke();
      if(mode==='c'){x.save();x.globalAlpha=.5;ovale('#fff4d6',cx-r*.42,cy-r*.42,r*.22,r*.12,-.7);x.restore()}};
    const demiPeche=(cx,cy,r,a=0)=>{rond(P('fond','#d8402a'),cx,cy,r);
      rond(radial('fond',cx,cy,r*.95,[[0,'#c2281a'],[.3,'#ea5a26'],[.52,'#ffa733'],[.8,'#ffcd55'],[1,'#ffd96e']]),cx,cy,r*.95);
      ovale(radial('fond',cx-r*.06,cy-r*.08,r*.42,[[0,'#a8582c'],[1,'#5b2812']]),cx,cy,r*.27,r*.36,a);
      if(mode==='c'){x.save();x.globalAlpha=.45;x.strokeStyle='#7a2a12';x.lineWidth=r*.02;for(let i=0;i<9;i++){x.beginPath();x.ellipse(cx,cy,r*.2,r*.3,a,i*.7,i*.7+.9);x.stroke()}x.restore()}};
    const fleur=(cx,cy,r)=>{x.save();x.translate(cx,cy);x.rotate(h()*TAU);for(let p=0;p<5;p++){x.rotate(TAU/5);
        x.fillStyle=radial('blanc',r*.45,0,r*.62,[[0,'#fff0f5'],[.55,'#f9b7cf'],[1,'#ea7ea8']]);x.beginPath();x.ellipse(r*.5,0,r*.5,r*.37,0,0,TAU);x.fill()}
      rond(P('encre','#b8164f'),0,0,r*.2);for(let p=0;p<8;p++){const a=p/8*TAU;rond(P('encre','#f6d34a'),Math.cos(a)*r*.3,Math.sin(a)*r*.3,r*.05)}x.restore()};
    // un vrai logo (boissons-logos.js) : centré en (cx,cy), largeur larg ; teinte(couleur d'origine, n° de la pièce) donne la couleur ou rien ;
    // options : haut (hauteur voulue, pour l'étirer comme sur la canette), ang, ombre [couleur, dx, dy], contour [couleur, épaisseur]
    const logo=(nom,cx,cy,larg,teinte,o={})=>{const L=LOGOS[nom];if(!L)return false;const sx=larg*k/L.w,sy=o.haut?o.haut*k/L.h:sx;
      x.save();x.translate(cx,cy);x.rotate(o.ang||0);x.scale(sx,sy);x.translate(-L.w/2,-L.h/2);x.lineJoin='round';
      const passe=(st,dx,dy,ep)=>L.p.forEach(([f,op,d],i)=>{const c=st||teinte(f,i);if(!c)return;const ch=chemin(nom,i,d);x.globalAlpha=mode==='c'&&!st?op:1;
        if(ep){x.strokeStyle=c;x.lineWidth=ep*k/sx;x.stroke(ch)}else{x.fillStyle=c;if(dx||dy){x.save();x.translate(dx*k/sx,dy*k/sy);x.fill(ch);x.restore()}else x.fill(ch)}});
      if(o.ombre)for(let i=o.ombre[3]||1;i>0;i--)passe(o.ombre[0],o.ombre[1]*i/(o.ombre[3]||1),o.ombre[2]*i/(o.ombre[3]||1));
      if(o.contour)passe(o.contour[0],0,0,o.contour[1]);
      passe(null,0,0);x.restore();return true};
    const BLANC=P('blanc','#ffffff'), ALU=P('alu','#e2e4e8');
    const H1="800 # 'Hanken Grotesk',sans-serif", H7="700 # 'Hanken Grotesk',sans-serif", H4="400 # 'Hanken Grotesk',sans-serif",
      ANT="400 # 'Anton',sans-serif", SERIF="700 # Georgia,'Times New Roman',serif", SERIFI="italic 700 # Georgia,'Times New Roman',serif", SCRIPT="500 # 'WindSong',cursive";

    ({
    coca(){ // tout rouge : GOÛT ORIGINAL en haut, le grand logo blanc qui déborde sur les côtés, 33cl en bas
      rect(degrade('fond',0,0,0,H,[[0,'#ea1a22'],[1,'#dc1019']]),0,0,W,H);
      texte('GOÛT',F,H*.168,60,H1,BLANC,{espace:7});
      texte('ORIGINAL',F,H*.212,60,H1,BLANC,{espace:7});
      const lw=1010*k; x.save();x.translate(F-lw/2,H*.47-lw*(7.528/24)/2-8.236*lw/24);x.scale(lw/24,lw/24);x.fillStyle=BLANC;x.fill(LOGO_COCA);x.restore();
      texte('33cl',F,H*.862,118,H1,BLANC,{espace:-1});
      x.save();x.translate(W*.06,H*.2);x.rotate(Math.PI/2);x.scale(520*k/24,520*k/24);x.translate(0,-12);x.fillStyle=BLANC;x.fill(LOGO_COCA);x.restore();
    },
    fanta(){ // orange franc, le vrai logo (lettres blanches sur écusson bleu) sur toute la largeur, tranche d'orange et éclaboussure dessous
      rect(degrade('fond',0,0,0,H,[[0,'#f47a14'],[.5,'#f26a0c'],[1,'#e85d08']]),0,0,W,H);
      bulles(50,'#ffd9a8',.62,.97,3,11,true);
      // éclaboussure de jus derrière la tranche
      x.fillStyle=P('fond','#ffb01f');x.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,rr=(150+46*Math.sin(a*6+.5)+30*Math.sin(a*11))*k;i?x.lineTo(X(150)+Math.cos(a)*rr*1.25,H*.565+Math.sin(a)*rr*.62):x.moveTo(X(150)+Math.cos(a)*rr*1.25,H*.565+Math.sin(a)*rr*.62)}x.fill();
      for(const[dx,dy,r]of[[-70,-80,16],[330,-40,13],[300,70,18],[-40,70,11],[360,20,8]])rond(P('fond','#ffb01f'),X(150+dx),H*.565+dy*k,r*k);
      agrume(X(170),H*.56,118*k,'#ff8f00','#fff2d8','#ff9d1c','#ffc85a');
      feuille(X(60),H*.515,120*k,36*k,-2.5,'#8fd14f','#2e8b3d','#c9f29b');
      logo('fanta',F,H*.315,800,(f,i)=>i?BLANC:P('encre','#1d2f9c'));
      texte('orange',X(-190),H*.535,58,H1,BLANC,{align:'left'});
      texte('saveur naturelle',X(-190),H*.57,24,H7,BLANC,{align:'left'});
      texte('Avec du jus',X(-190),H*.615,24,H1,BLANC,{align:'left'});texte("d'orange",X(-190),H*.638,24,H1,BLANC,{align:'left'});
      texte('33cl',F,H*.93,54,H1,BLANC);
    },
    orangina(){ // bleu nuit, spirale de zeste d'orange, ORANGINA blanc écrit de bas en haut, « et sa pulpe ! »
      rect(degrade('fond',0,0,0,H,[[0,'#133d80'],[.5,'#0c2d66'],[1,'#071c45']]),0,0,W,H);
      bulles(90,'#ffffff',.03,.3,3,15,true);
      // le zeste : un ruban en hélice, peau orange devant, intérieur blanc-jaune derrière
      const zx=X(110),zA=230*k,zw=74*k,tours=2.6,y0=H*.05,y1=H*.97,pas=520;
      for(const devant of[false,true]){for(let i=0;i<pas;i++){
        const seg=t=>{const a=t*tours*TAU,ca=Math.cos(a);return{xx:zx+zA*Math.sin(a),yy:y0+(y1-y0)*t,w:zw*(.16+.84*Math.abs(ca)),ca}};
        const p0=seg(i/pas),p1=seg((i+1)/pas); if((p0.ca>0)!==devant) continue;
        const v=Math.abs(p0.ca); let st;
        if(mode!=='c') st=mr(devant?'fond':'blanc');
        else st=devant?`rgb(${Math.round(225+30*v)},${Math.round(100+52*v)},${Math.round(8+22*v)})`:`rgb(${Math.round(170+70*v)},${Math.round(140+80*v)},${Math.round(90+70*v)})`;
        forme(st,[[p0.xx,p0.yy-p0.w],[p1.xx,p1.yy-p1.w],[p1.xx,p1.yy+p1.w],[p0.xx,p0.yy+p0.w]]);
        // bords du ruban plus sombres : le zeste est bombé
        if(mode==='c'){x.save();x.globalAlpha=.28*(devant?1:.6);for(const sg of[-1,1])forme('#5a2600',[[p0.xx,p0.yy+sg*p0.w],[p1.xx,p1.yy+sg*p1.w],[p1.xx,p1.yy+sg*p1.w*.72],[p0.xx,p0.yy+sg*p0.w*.72]]);x.restore()}}}
      if(mode==='c'){x.save();x.globalAlpha=.25;for(let i=0;i<500;i++){const t=h(),a=t*tours*TAU,ca=Math.cos(a);if(ca<.2)continue;
        rond('#b85a00',zx+zA*Math.sin(a)+(h()-.5)*20*k,y0+(y1-y0)*t+(h()-.5)*zw*1.4*ca,2.2*k)}x.restore()}
      x.save();x.translate(X(-95),H*.48);x.rotate(-Math.PI/2);
      texte('ORANGINA',0,0,205,H1,BLANC,{penche:-.2,espace:4,max:1020,contour:P('encre','#071c45'),ep:12});
      x.restore();
      texte('et sa Pulpe !',X(150),H*.845,104,SCRIPT,P('encre','#ffd23f'),{ang:-.12});
      texte('SANS COLORANT',F,H*.91,26,H1,BLANC,{espace:6});
      texte('SANS ARÔME ARTIFICIEL',F,H*.94,26,H1,BLANC,{espace:6});
      texte('33cl',X(-330),H*.94,40,H1,BLANC);
    },
    schweppes(){ // rouge orangé, écusson à la fontaine, bande jaune en biais portant le vrai logo noir, agrumes coupés
      rect(degrade('fond',0,0,0,H,[[0,'#f45f2e'],[1,'#d9361f']]),0,0,W,H);
      for(let i=0;i<70;i++) rond(BLANC,h()*W,H*(.05+h()*.6),(2+h()*5)*k);
      texte('AGRUMES',F,H*.112,88,H1,BLANC,{espace:14});
      texte("BOISSON GAZEUSE AUX SAVEURS D'AGRUMES",F,H*.158,22,H7,BLANC,{espace:4});
      // l'écusson : rond rouge cerclé d'or, fontaine dorée à trois vasques
      const ex=X(-190),ey=H*.27,er=84*k,or=P('encre','#f2c230');
      rond(or,ex,ey,er);rond(P('encre','#c8102e'),ex,ey,er*.86);
      ovale(or,ex,ey+er*.5,er*.5,er*.09);ovale(or,ex,ey+er*.08,er*.33,er*.06);ovale(or,ex,ey-er*.28,er*.18,er*.04);rect(or,ex-er*.05,ey-er*.4,er*.1,er*.9);
      x.strokeStyle=or;x.lineWidth=er*.045;for(const s of[-1,1])for(let i=0;i<2;i++){x.beginPath();x.moveTo(ex,ey-er*(.42-i*.36));x.quadraticCurveTo(ex+s*er*(.3+i*.15),ey-er*(.55-i*.36),ex+s*er*(.34+i*.16),ey-er*(.05-i*.4));x.stroke()}
      // la bande jaune suit la pente du logo (il monte de gauche à droite)
      x.save();x.translate(F,H*.47);x.rotate(-.452);rect(P('encre','#ffd400'),-640*k,-112*k,1280*k,224*k);rect(P('encre','#e9b800'),-640*k,98*k,1280*k,14*k);x.restore();
      logo('schweppes',F,H*.47,760,()=>P('encre','#111111'));
      texte('J. Schweppe',X(170),H*.66,84,SCRIPT,BLANC,{ang:-.08});
      texte('1783',X(-250),H*.7,34,SERIF,BLANC,{espace:6});
      agrume(X(-280),H*.83,140*k,'#f6a400','#fff3d1','#ff8a1f','#ffc15a');
      agrume(X(20),H*.86,165*k,'#f2a7a2','#fff1eb','#ef4d5a','#ffa1a6');
      agrume(X(300),H*.82,118*k,'#4e9a2a','#f3ffe0','#8ed04d','#c9f08b');
      texte('33cl',X(-370),H*.95,34,H1,BLANC);
    },
    sprite(){ // vert franc, le vrai logo blanc couché le long de la canette, de bas en haut, petite mention jaune sur le côté
      rect(degrade('fond',0,0,0,H,[[0,'#19b25a'],[.3,'#00a651'],[1,'#008c41']]),0,0,W,H);
      if(mode==='c'){x.save();x.globalAlpha=.06;x.fillStyle='#ffffff';for(let i=0;i<9;i++){const xx=h()*W;x.beginPath();x.moveTo(xx,H*.1);x.lineTo(xx+90*k,H*.1);x.lineTo(xx-150*k,H);x.lineTo(xx-240*k,H);x.fill()}x.restore()}
      bulles(70,'#e9fff1',.1,.97,5,22,true);
      logo('sprite',X(-40),H*.49,1230,()=>BLANC,{ang:-Math.PI/2});
      texte('CITRON-CITRON VERT',X(270),H*.4,34,H1,P('encre','#ffe600'),{ang:-Math.PI/2,espace:5});
      texte('GOÛT NATURELLEMENT RAFRAÎCHISSANT',X(320),H*.4,20,H7,BLANC,{ang:-Math.PI/2,espace:3});
      texte('33cl',X(290),H*.93,44,H1,BLANC);
    },
    sevenup(){ // verts en facettes, grand 7 blanc qui traverse la canette, rond rouge « up », mention jaune en haut
      rect(P('fond','#86c440'),0,0,W,H);
      // une face toutes les demi-canettes : facettes citron, vert sombre et vert moyen autour du 7
      for(const c0 of[F-W/2,F,F+W/2]){const Q=v=>c0+v*k;
        forme(P('fond','#c6db3c'),[[Q(200),H*.34],[Q(512),H*.34],[Q(512),H*.72],[Q(-140),H*.72]]);
        forme(P('fond','#1f5c2e'),[[Q(-512),H*.6],[Q(-250),H*.6],[Q(60),H*.86],[Q(-512),H*.86]]);
        forme(P('fond','#4fa83a'),[[Q(-512),H*.86],[Q(60),H*.86],[Q(512),H*.72],[Q(512),H],[Q(-512),H]]);
        forme(P('fond','#2f7d33'),[[Q(-140),H*.72],[Q(512),H*.72],[Q(512),H*.8],[Q(-20),H*.8]]);
        forme(BLANC,[[Q(-512),H*.255],[Q(330),H*.255],[Q(290),H*.34],[Q(-512),H*.34]]);
        forme(BLANC,[[Q(70),H*.34],[Q(290),H*.34],[Q(-250),H*.64],[Q(-470),H*.64]]);
      }
      texte('SAVEUR CITRON & CITRON VERT',F,H*.13,34,H1,P('encre','#f2f58a'),{espace:8});
      rond(P('encre','#e11b22'),X(90),H*.47,158*k);
      texte('up',X(92),H*.462,205,H1,BLANC,{penche:-.2,espace:-6});
      texte('33cl',X(300),H*.95,40,H1,BLANC);
    },
    lipton(){ // jaune orangé, le vrai logo (bandeau rouge sur soleil jaune), pêche et feuilles, PÊCHE blanc, ICE TEA, pavé 33CL
      rect(degrade('fond',0,0,0,H,[[0,'#ffc62a'],[.45,'#fbae28'],[1,'#f2861d']]),0,0,W,H);
      feuille(X(-40),H*.475,230*k,62*k,-2.7,'#86c84a','#2f8a32','#c4ec92');
      feuille(X(20),H*.485,200*k,54*k,-.35,'#7cc243','#2b8030','#bfe88c');
      peche(X(150),H*.445,116*k); demiPeche(X(-150),H*.46,94*k,.4);
      const T=['#ffd41a','#ffffff','#ffffff','#ffffff','#ffffff','#ffffff','#ffffff','#ffffff','#ffffff','#8a0a1c','#c8102e','#ffffff'];
      logo('lipton',F,H*.2,430,(f,i)=>P(i===0||i>=9?'encre':'blanc',T[i]));
      texte('PÊCHE',F,H*.635,190,H1,BLANC,{espace:2,relief:[P('encre','#d9601a'),10,.3,1]});
      texte('ICE TEA',F,H*.72,84,H1,BLANC,{espace:12,relief:[P('encre','#d9601a'),6,.3,1]});
      rect(P('encre','#ffd200'),F-115*k,H*.84,230*k,94*k);
      texte('33CL',F,H*.84+47*k,64,H1,P('encre','#b8361a'));
    },
    fuze(){ // couleur pêche, grande feuille verte, demi-pêche, le vrai logo (fuze blanc, tea sombre), THÉ NOIR GLACÉ rouge
      rect(degrade('fond',0,0,0,H,[[0,'#f8b28a'],[1,'#ee926c']]),0,0,W,H);
      feuille(X(-380),H*.5,760*k,215*k,-.62,'#8fcb4c','#2b8a3a','#bfe79a');
      demiPeche(X(70),H*.44,150*k,.5);
      logo('fuze',F,H*.285,640,(f,i)=>i?P('encre','#12351c'):BLANC,{ombre:[P('encre','#1f5f2e'),3,4,3]});
      rond(P('encre','#2f8f3a'),X(215),H*.12,66*k);
      texte('Faible en',X(215),H*.108,20,H1,BLANC);texte('calories',X(215),H*.132,20,H1,BLANC);
      texte('THÉ NOIR GLACÉ',F,H*.62,64,H1,P('encre','#c8102e'),{espace:3});
      texte('saveur PÊCHE intense',F,H*.665,44,H7,P('encre','#c8102e'));
      rond(P('encre','#2f8f3a'),X(150),H*.79,58*k);feuille(X(124),H*.81,58*k,20*k,-.9,'#ffffff','#e8f5e0');
      texte('33cl',F,H*.92,52,H1,P('encre','#c8102e'));
    },
    arizona(){ // vert d'eau, branches de cerisier en fleurs, AriZona vertical blanc cerclé d'or, Green Tea
      rect(degrade('fond',0,0,0,H,[[0,'#cbefe3'],[.6,'#a8dfcc'],[1,'#8ccfb8']]),0,0,W,H);
      const branche=(x0,y0,a,l,ep)=>{let X_=x0,Y_=y0;const fl=[];x.strokeStyle=P('encre','#2f2219');x.lineCap='round';
        for(let i=0;i<10;i++){const X2=X_+Math.cos(a)*l/10,Y2=Y_+Math.sin(a)*l/10;x.lineWidth=ep*(1-i/12)*k;x.beginPath();x.moveTo(X_,Y_);x.lineTo(X2,Y2);x.stroke();
          if(i>1)for(let q=0;q<2;q++)fl.push([X2+(h()-.5)*90*k,Y2+(h()-.5)*90*k,(26+h()*20)*k]);
          if(i%3===1){const b2=a+(h()>.5?.9:-.9),L2=l*.18;x.lineWidth=ep*.4*k;x.beginPath();x.moveTo(X2,Y2);x.lineTo(X2+Math.cos(b2)*L2,Y2+Math.sin(b2)*L2);x.stroke();fl.push([X2+Math.cos(b2)*L2,Y2+Math.sin(b2)*L2,34*k],[X2+Math.cos(b2)*L2*.6,Y2+Math.sin(b2)*L2*.6+20*k,28*k])}
          X_=X2;Y_=Y2;a+=(h()-.5)*.5}
        fl.forEach(([fx_,fy,r])=>fleur(fx_,fy,r))};
      branche(X(-300),H*1.02,-1.2,1250*k,30);branche(X(60),H*.62,-.75,620*k,15);branche(X(330),H*.98,-1.95,900*k,22);branche(X(-120),H*.3,-.2,420*k,12);
      logo('arizona',X(-215),H*.5,1120,f=>f==='#ffffff'?P('encre','#f29ab8'):BLANC,{ang:-Math.PI/2,contour:[P('encre','#2b2b2b'),9],ombre:[P('encre','#2b2b2b'),5,5,4]});
      texte('ORIGINAL',X(140),H*.64,30,H7,P('encre','#a8821f'),{espace:6});
      texte('Green Tea',X(140),H*.7,98,SERIF,P('encre','#1e5a3a'));
      texte('with HONEY',X(140),H*.755,30,H7,P('encre','#1e5a3a'),{espace:4});
      texte('500ml',X(140),H*.93,34,H1,P('encre','#1e5a3a'));
    },
    oasis(){ // orange, TROPICAL en haut, Oasis rouge cerclé de blanc en diagonale sur une tache bleue, feuilles
      rect(degrade('fond',0,0,0,H,[[0,'#fb8b2c'],[1,'#ee6812']]),0,0,W,H);
      texte('TROPICAL',F,H*.115,130,ANT,BLANC,{espace:6});
      feuille(X(-150),H*.36,190*k,58*k,-2.4,'#6cc04a','#1f7a34','#b8e890');
      feuille(X(160),H*.56,180*k,52*k,.5,'#6cc04a','#1f7a34','#b8e890');
      { const cx=F,cy=H*.46,r=255*k;x.fillStyle=radial('fond',cx-r*.25,cy-r*.35,r*1.4,[[0,'#8fdcfa'],[.5,'#3aa9e6'],[1,'#1574c2']]);x.beginPath();
        for(let i=0;i<=72;i++){const a=i/72*TAU,rr=r*(1+.07*Math.sin(a*5+.4)+.04*Math.sin(a*11));i?x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.94):x.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.94)}x.fill();
        if(mode==='c'){x.save();x.globalAlpha=.35;ovale('#ffffff',cx-r*.35,cy-r*.45,r*.32,r*.12,-.5);x.restore()} }
      x.save();x.translate(F,H*.46);x.rotate(-1.0);
      texte('Oasis',0,0,250,H1,P('encre','#e30613'),{contour:BLANC,ep:30,penche:-.1,max:720,relief:[P('encre','#9c0a12'),12,.4,1]});
      x.restore();
      texte("À L'EAU DE SOURCE",X(40),H*.705,30,H1,BLANC,{espace:3});
      texte('100%',F,H*.77,46,H1,BLANC);
      texte("D'INGRÉDIENTS D'ORIGINE NATURELLE",F,H*.805,21,H7,BLANC,{espace:2});
      texte('33cl',F,H*.92,56,H1,BLANC);
    },
    redbull(){ // bleu métallisé et alu nu en grands triangles, Red Bull rouge, soleil jaune et deux taureaux
      const BLEU=P('metal','#1f3a86'), ARG=P('alu','#dfe2e7');
      rect(BLEU,0,0,W,H);
      for(const c0 of[F-W/2,F,F+W/2]){forme(ARG,[[c0+40*k,0],[c0+512*k,0],[c0+512*k,H*.5],[c0-70*k,H*.5]]);forme(ARG,[[c0-512*k,H*.5],[c0+70*k,H*.5],[c0-40*k,H],[c0-512*k,H]])}
      texte('Boisson énergisante',X(-190),H*.075,22,H7,BLANC,{align:'left'});texte('Avec taurine. Légèrement gazéifiée.',X(-190),H*.1,22,H4,BLANC,{align:'left'});
      logo('redbull',F,H*.355,560,()=>P('encre','#d2003c'));
      const s=16.5*k;rond(P('encre','#ffc20e'),F,H*.45,76*k);
      for(const sens of[1,-1]){x.save();x.translate(F,H*.478);x.scale(sens*s,s);x.translate(-18,-12.3);x.fillStyle=P('encre','#d8173a');x.fill(LOGO_TAUREAU);x.restore()}
      texte('ENERGY DRINK',F,H*.575,50,H1,P('encre','#d8173a'),{espace:14});
      texte('Avec Taurine.  |  Vivifie le corps et l’esprit.',F,H*.93,26,H7,BLANC,{espace:1});
      texte('25cl',X(-330),H*.93,30,H1,BLANC);
    }
    })[b.id]();

    // le haut du col reste en alu nu (l'impression s'arrête avant le sertissage), l'encre y est un peu plus sombre
    // car le métal a été rétreint ; en bas, un fin liseré d'alu avant l'arrondi du fond
    const col=b.col??.045, bas=b.bas??.012;
    if(mode==='c'){const o=x.createLinearGradient(0,H*col,0,H*.09);o.addColorStop(0,'rgba(0,0,0,.24)');o.addColorStop(1,'rgba(0,0,0,0)');rect(o,0,H*col,W,H*(.09-col))}
    rect(ALU,0,0,W,H*col); rect(ALU,0,H*(1-bas),W,H*bas+1);
    const sombre=b.clair?P('encre','#1a1a1a'):BLANC;
    // le dos : mentions en petit texte imprimé, tableau sans fond, code-barres dans son cadre blanc, logo de tri
    const dx=W*.9, bw=190*k;
    texte('INGRÉDIENTS',dx,H*.17,20,H1,sombre,{espace:3});
    x.fillStyle=sombre;for(let i=0;i<7;i++){const l=bw*(.7+.3*((i*37)%10)/10);x.fillRect(dx-bw/2,H*.2+i*H*.022,l,3*k)}
    x.strokeStyle=sombre;x.lineWidth=2*k;x.strokeRect(dx-bw/2,H*.38,bw,H*.16);
    for(let i=1;i<6;i++){x.fillRect(dx-bw/2,H*.38+i*H*.16/6,bw,1.5*k);x.fillRect(dx-bw/2+8*k,H*.38+(i-.55)*H*.16/6,bw*.45,2.5*k);x.fillRect(dx+bw*.25,H*.38+(i-.55)*H*.16/6,bw*.2,2.5*k)}
    rect(P('blanc','#ffffff'),dx-bw*.38,H*.6,bw*.76,H*.14);
    let g2=11;x.fillStyle=P('encre','#1a1210');for(let xx=dx-bw*.38+10*k;xx<dx+bw*.38-10*k;){const e=(1+(g2=(g2*7+3)%11)%4)*1.8*k;x.fillRect(xx,H*.615,e,H*.1);xx+=e+(1+g2%3)*2*k}
    x.save();x.translate(dx,H*.81);x.strokeStyle=sombre;x.lineWidth=4*k;for(let a=0;a<3;a++){x.rotate(TAU/3);x.beginPath();x.moveTo(-18*k,-14*k);x.lineTo(18*k,-14*k);x.lineTo(10*k,-22*k);x.stroke()}x.restore();
    texte('À servir bien frais · Canette recyclable',W*.8,H*.5,24,H4,sombre,{ang:-Math.PI/2,espace:1});
    const t=new T.CanvasTexture(c);if(mode==='c')t.encoding=T.sRGBEncoding;t.anisotropy=R.capabilities.getMaxAnisotropy();return t;
  };
  const W=petit()?1024:1536;
  return {c:faire('c',W),m:faire('m',W/2)};
}

const cadre=new T.Group(); S.add(cadre);
const boites=[];
let nappeGouttes=null;

/* ---------- vraies photos (photos.js) : une photo détourée prend la place de la canette modélisée ---------- */
const PH=window.PHOTOS||{};
// fond uni (blanc, gris, couleur) : on le retire en partant des bords ; une photo déjà détourée est gardée telle quelle
function detourer(x,w,h){
  const im=x.getImageData(0,0,w,h),d=im.data,coins=[0,w-1,(h-1)*w,h*w-1];
  if(coins.every(k=>d[k*4+3]>250)){
    const f=[0,0,0];coins.forEach(k=>{for(let z=0;z<3;z++)f[z]+=d[k*4+z]/4});
    const ecart=k=>Math.hypot(d[k*4]-f[0],d[k*4+1]-f[1],d[k*4+2]-f[2]),vu=new Uint8Array(w*h),pile=[];
    const voir=k=>{if(!vu[k]&&ecart(k)<64){vu[k]=1;pile.push(k)}};
    for(let i=0;i<w;i++){voir(i);voir((h-1)*w+i)} for(let j=0;j<h;j++){voir(j*w);voir(j*w+w-1)}
    while(pile.length){const k=pile.pop(),i=k%w;d[k*4+3]=255*Math.min(1,Math.max(0,(ecart(k)-22)/42));if(i)voir(k-1);if(i<w-1)voir(k+1);if(k>=w)voir(k-w);if(k<w*(h-1))voir(k+w)}
    x.putImageData(im,0,0);
  }
  // cadre serré sur ce qui reste, pour que toutes les boissons aient la même hauteur à l'écran
  let x0=w,x1=-1,y0=h,y1=-1;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(d[(j*w+i)*4+3]>40){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}
  return x1<x0?[0,0,w,h]:[x0,y0,x1-x0+1,y1-y0+1];
}
async function photoDe(b){
  const nom=(PH.boissons||{})[b.id]; if(!nom) return null;
  try{
    const im=new Image(); im.src=(PH.dossier||'../photos/')+'boissons/'+nom; await im.decode();
    const h=Math.min(im.naturalHeight,petit()?900:1500),w=Math.max(1,Math.round(h*im.naturalWidth/im.naturalHeight));
    const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);
    const[cx,cy,cw,ch]=detourer(x,w,h),r=document.createElement('canvas');r.width=cw;r.height=ch;r.getContext('2d').drawImage(c,cx,cy,cw,ch,0,0,cw,ch);
    const t=new T.CanvasTexture(r);t.encoding=T.sRGBEncoding;t.anisotropy=8;
    return {t,ratio:cw/ch};
  }catch{return null}                             // photo absente ou illisible : on garde la canette en 3D
}
function cliche(p,v){
  const H=2.495*(p.forme?p.forme[1]:1);          // même hauteur que la canette modélisée
  const mat=new T.MeshBasicMaterial({map:v.t,transparent:true,alphaTest:.04,toneMapped:false,side:T.DoubleSide});
  const g=new T.Mesh(new T.PlaneGeometry(H*v.ratio,H),mat); g.position.y=-.0155*H/2.495;
  const pivot=new T.Group(); pivot.add(g); cadre.add(pivot);
  pivot.userData={mat,g,photo:true,phase:Math.random()*TAU,tour:0};
  return pivot;
}
function canette(p,etq){
  const g=new T.Group(), al=metal(p.couvercle);
  const mat=new T.MeshPhysicalMaterial({map:etq.c,metalnessMap:etq.m,roughnessMap:etq.m,metalness:1,roughness:1,
    clearcoat:1,clearcoatRoughness:1,clearcoatRoughnessMap:nappeGouttes.givre,clearcoatNormalMap:nappeGouttes.relief,clearcoatNormalScale:new T.Vector2(.26,.26)});
  g.add(new T.Mesh(corpsGeo,mat),new T.Mesh(fondGeo,al.fond),new T.Mesh(hautGeo,al.sertissage),new T.Mesh(plaqueGeo,al.panneau));
  const a=new T.Mesh(anneauGeo,al.languette);a.rotation.x=-.035;g.add(a,new T.Mesh(rivetGeo,al.languette));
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
      u.g.rotation.y=mel(u.g.rotation.y,u.spin+Math.atan2(C.position.x-F.x,C.position.z-F.z),k); b.scale.setScalar(mel(b.scale.x,F.s,k));
      sombre*=1-k; b.visible=true;
    }
    if(loin>0){b.position.y-=loin*3.6;b.position.z-=loin*1.2;b.rotation.z+=loin*.6*(s||1);sombre=Math.max(sombre,loin);if(loin>.98)b.visible=false}
    // une photo ne tourne pas sur elle-même : elle garde son penché et reste face à l'objectif
    if(u.photo){b.rotation.x=0;u.g.rotation.y=Math.atan2(C.position.x-b.position.x,C.position.z-b.position.z)-cadre.rotation.y}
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
  boites.forEach((b,j)=>{const u=b.userData,c=fx.ouvert&&j===fx.j?1:0;u.fl=Math.max(0,Math.min(1,(u.fl||0)+(c?1:-1)*dt*vit));if(c&&!fx.glisse&&!calme)u.spin+=((u.face??u.spin)+Math.sin(t*.0006)*.4-u.spin)*(1-Math.exp(-dt*1.6))});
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
  const vues=await Promise.all(BOISSONS.map(photoDe));
  const etq=BOISSONS.map((b,i)=>vues[i]?null:etiquette(b));
  for(let j=0;j<PLACES;j++){const i=j%N;boites.push(vues[i]?cliche(BOISSONS[i],vues[i]):canette(BOISSONS[i],etq[i]))}
  R.compile(S,C); pret=true; zone.classList.add('pret'); lancer();
}
preparer();
// pour les captures : figer la boucle et rendre une image précise
window.__b3={etiquettes:()=>boites.slice(0,N).map(b=>b.userData.mat.map.image.toDataURL('image/jpeg',.85)),figer(){fige=true;entree=1},aller(i){vise=cur=i},image(t){taille();lueur.intensity=2.2;t0=t-16;image(t)}};
})();
