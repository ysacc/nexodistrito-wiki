import importedAnime from "./animeflv-at.json";
import importedManga from "./lectortmo.json";

export type Installment={title:string;url:string};
export type Entry={slug:string;title:string;section:string;format?:string;adultOnly?:boolean;source:string;reference:string;chapter?:"video"|"comic"|"novel";summary:string;body:string;genres?:string[];externalMetadata?:boolean;coverUrl?:string|null;installments?:Installment[]};
export const entries:Entry[] = [
{slug:"todavia-voy-a-llegar",title:"Todavía voy a llegar",section:"Manga",format:"Novela ligera",source:"NexoDistrito",reference:"#capitulo",chapter:"novel",summary:"Suspenso · La bajada",body:"Un desarrollador queda atrapado en una torre de San Isidro después de un temblor. Mientras desciende, reconoce las reglas de un juego que jamás publicó. Su hijo lo espera en Ate."},
{slug:"frecuencia-cero",title:"Frecuencia Cero",section:"Anime",format:"Corto animado",source:"NexoDistrito",reference:"#capitulo",chapter:"video",summary:"Ciencia ficción · Original de NexoDistrito",body:"Cuando la ciudad pierde la luz, Iria sube a la azotea para restablecer la señal de una radio. Corto ilustrado con subtítulos en español.",genres:["Ciencia ficción"]},
{slug:"frecuencia-cero",title:"Frecuencia Cero",section:"Manga",format:"Manga",source:"NexoDistrito",reference:"#capitulo",chapter:"comic",summary:"Ciencia ficción · Original de NexoDistrito",body:"La marea deja incomunicado a un barrio entero. La técnica de radio Iria intenta transmitir desde la única azotea que sigue accesible."},

{slug:"frieren",title:"Frieren: Beyond Journey’s End",section:"Anime",source:"Crunchyroll",reference:"https://www.crunchyroll.com/series/GG5H5XQX4/frieren-beyond-journeys-end",summary:"Fantasía · Aventura",body:"Después de derrotar al Rey Demonio, una maga elfa emprende un nuevo viaje. Su longevidad pone en perspectiva los vínculos que hizo con su antiguo grupo de aventureros.",genres:["Fantasía","Aventura"]},
{slug:"my-hero-academia",title:"My Hero Academia",section:"Anime",source:"Crunchyroll",reference:"https://www.crunchyroll.com/series/GYNV9DP2R/my-hero-academia",summary:"Acción · Superhéroes",body:"Izuku Midoriya aspira a convertirse en héroe en un mundo en el que la mayoría de las personas nace con habilidades especiales.",genres:["Acción","Superhéroes"]},
{slug:"one-piece",title:"ONE PIECE",section:"Manga",source:"MANGA Plus",reference:"https://mangaplus.shueisha.co.jp/titles/100020",summary:"Aventura · Eiichiro Oda",body:"Monkey D. Luffy reúne una tripulación y sale al mar en busca del tesoro que da nombre a la obra."},
{slug:"spy-x-family",title:"SPY × FAMILY",section:"Manga",source:"MANGA Plus",reference:"https://mangaplus.shueisha.co.jp/titles/100056",summary:"Comedia · Tatsuya Endo",body:"Un espía organiza una familia para cumplir una misión. Su nueva hija puede leer mentes y su esposa guarda su propio secreto."},

{slug:"haikyu",title:"HAIKYU!!",section:"Anime",source:"Crunchyroll",reference:"https://www.crunchyroll.com/series/GY8VM8MWY/haikyu",summary:"Deportes · Voleibol",body:"Tras ver jugar a un estudiante apodado el Pequeño Gigante, Shoyo Hinata quiere competir en voleibol pese a su baja estatura. En Karasuno debe aprender a trabajar en equipo con un antiguo rival.",genres:["Deportes","Voleibol"]},
{slug:"chainsaw-man",adultOnly:true,title:"Chainsaw Man",section:"Manga",source:"MANGA Plus",reference:"https://mangaplus.shueisha.co.jp/titles/100037",summary:"Acción · Tatsuki Fujimoto",body:"Denji sobrevive cazando demonios con Pochita. Al cambiar su vida, debe decidir qué quiere de la libertad que nunca había tenido. La obra incluye violencia gráfica."},

{slug:"tower-of-god",title:"Tower of God",section:"Manga",format:"Manhwa",source:"WEBTOON",reference:"https://www.webtoons.com/en/fantasy/tower-of-god/list?title_no=95",summary:"Fantasía · SIU",body:"Bam entra en una torre que promete conceder deseos a quienes alcanzan la cima. Para encontrar a Rachel, deberá superar las pruebas de cada piso y decidir en quién confiar."},
{slug:"the-god-of-high-school",title:"The God of High School",section:"Manga",format:"Manhwa",source:"WEBTOON",reference:"https://www.webtoons.com/en/action/the-god-of-high-school/list?title_no=66",summary:"Acción · Yongje Park",body:"Jin Mori acepta participar en un torneo de artes marciales donde el ganador puede pedir un deseo. Las reglas del combate cambian cuando se revela lo que hay detrás de la competencia."},
...importedAnime,
...importedManga,
];
