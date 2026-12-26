import { bindDialog, reveal } from './interactions.js'

const projects = [...document.querySelectorAll('.project')]
const viewer = document.querySelector('dialog')
const preview = viewer.querySelector('.preview')
const desc = viewer.querySelector('.description')
let current = 0

function renderProject(index) {
  current = (index + projects.length) % projects.length
  const button = projects[current]
  const details = button.nextElementSibling.cloneNode(true)
  const cover = button.closest('article').querySelector('.cover').cloneNode(true)
  const image = cover.querySelector('img')
  for (const shot of cover.querySelectorAll('img')) shot.loading = 'eager'
  if (!image.alt) image.alt = button.querySelector('.medium').textContent + ' preview'
  const night = document.documentElement.dataset.scene === 'bluehour'
  if (image.dataset.detail) image.src = night && image.dataset.night ? image.dataset.night : image.dataset.detail
  preview.replaceChildren(cover)
  viewer.querySelector('#project-title').textContent = button.querySelector('.caption').firstChild.textContent
  viewer.querySelector('#project-role').replaceChildren(details.querySelector('.role'))
  details.querySelector('.lead').id = 'project-lead'
  viewer.querySelector('output').textContent = [current + 1, projects.length].map(n => String(n).padStart(2, '0')).join(' / ')
  viewer.querySelector('.links').replaceChildren(...details.querySelectorAll('a'))
  viewer.querySelector('#project-note').replaceChildren(...details.querySelectorAll('p'))
  viewer.scrollTop = 0
}

function showProject(index, direction = 0) {
  if (viewer.hasAttribute('data-closing')) return
  renderProject(index)
  if (!viewer.open) {
    viewer.showModal()
  } else if (direction) {
    viewer.style.setProperty('--page-shift', direction * 14 + 'px')
    reveal(preview)
    reveal(desc)
  }
}

bindDialog(viewer, viewer.querySelector('#close'))
projects.forEach((button, i) => button.onclick = () => showProject(i))
viewer.querySelector('.pager button:first-of-type').onclick = () => showProject(current - 1, -1)
viewer.querySelector('.pager button:last-child').onclick = () => showProject(current + 1, 1)
viewer.onkeydown = event => {
  if (event.key === 'ArrowLeft') showProject(current - 1, -1)
  if (event.key === 'ArrowRight') showProject(current + 1, 1)
}
