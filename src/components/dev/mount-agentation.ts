import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { Agentation } from 'agentation'

const host = document.createElement('div')
document.body.append(host)
createRoot(host).render(createElement(Agentation))
