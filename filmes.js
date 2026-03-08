const API_KEY = "333b8027a6d4ce8c045461693bfa0771"

const BASE = "https://api.themoviedb.org/3"
const IMG = "https://image.tmdb.org/t/p/w500"

const content = document.getElementById("content")
const modal = document.getElementById("modal")
const videoContainer = document.getElementById("videoContainer")
const closeModal = document.getElementById("closeModal")
const searchInput = document.getElementById("searchInput")

async function fetchData(url){

const res = await fetch(url)
return await res.json()

}

function render(items,type){

content.innerHTML = ""

items.forEach(item=>{

if(!item.poster_path) return
if(item.media_type==="person") return

const title = item.title || item.name
const mediaType = item.media_type || type

const card = document.createElement("div")
card.className = "card"

card.innerHTML = `
<img src="${IMG}${item.poster_path}">
<h3>${title}</h3>
`

card.onclick = ()=>openTrailer(item.id,mediaType,title)

content.appendChild(card)

})

}

async function openTrailer(id,type,title){

let data = await fetchData(`${BASE}/${type}/${id}/videos?api_key=${API_KEY}&language=pt-BR`)

if(!data.results || data.results.length===0){
data = await fetchData(`${BASE}/${type}/${id}/videos?api_key=${API_KEY}`)
}

if(!data.results || data.results.length===0){
data = await fetchData(`${BASE}/${type}/${id}/videos?api_key=${API_KEY}&language=en-US`)
}

let video = data.results.find(v => v.type==="Trailer" && v.site==="YouTube")

if(!video){
video = data.results.find(v => v.site==="YouTube")
}

modal.style.display = "flex"

if(video){

videoContainer.innerHTML = `
<iframe
src="https://www.youtube.com/embed/${video.key}?autoplay=1"
allowfullscreen>
</iframe>
`

}else{

const query = encodeURIComponent(title + " trailer")

videoContainer.innerHTML = `
<iframe
src="https://www.youtube.com/embed?listType=search&list=${query}"
allowfullscreen>
</iframe>
`

}

}

closeModal.onclick = ()=>{

modal.style.display="none"
videoContainer.innerHTML=""

}

async function loadHome(){

const data = await fetchData(`${BASE}/trending/movie/week?api_key=${API_KEY}`)

render(data.results,"movie")

}

async function loadMovies(){

const data = await fetchData(`${BASE}/movie/popular?api_key=${API_KEY}&language=pt-BR`)

render(data.results,"movie")

}

async function loadSeries(){

const data = await fetchData(`${BASE}/tv/popular?api_key=${API_KEY}&language=pt-BR`)

render(data.results,"tv")

}

// NOVA FUNÇÃO PARA GÊNERO
async function loadGenre(id){

const data = await fetchData(`${BASE}/discover/movie?api_key=${API_KEY}&language=pt-BR&with_genres=${id}`)

render(data.results,"movie")

}

async function search(){

const q = searchInput.value

if(!q) return

const data = await fetchData(`${BASE}/search/multi?api_key=${API_KEY}&language=pt-BR&query=${q}`)

const results = data.results.filter(item =>
item.poster_path &&
(item.media_type === "movie" || item.media_type === "tv")
)

content.innerHTML = ""

results.forEach(item=>{

const title = item.title || item.name
const type = item.media_type

const card = document.createElement("div")
card.className = "card"

card.innerHTML = `
<img src="${IMG}${item.poster_path}">
<h3>${title}</h3>
`

card.onclick = ()=>openTrailer(item.id,type,title)

content.appendChild(card)

})

}

document.getElementById("homeBtn").onclick = loadHome
document.getElementById("moviesBtn").onclick = loadMovies
document.getElementById("seriesBtn").onclick = loadSeries
document.getElementById("searchBtn").onclick = search

loadHome()