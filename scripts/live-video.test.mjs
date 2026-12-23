import { expect, test } from 'vitest'
import { findStream } from './live-video.mjs'

const HD = 'Live High-Definition Views from the International Space Station (Official NASA Stream)'
const STATION = 'Live Video from the International Space Station (Official NASA Stream)'

function video(contentId, title, live = true) {
  const badge = { thumbnailBadgeViewModel: { badgeStyle: `THUMBNAIL_OVERLAY_BADGE_STYLE_${live ? 'LIVE' : 'DEFAULT'}` } }
  return {
    richItemRenderer: {
      content: {
        lockupViewModel: {
          contentId,
          contentImage: { badges: [badge] },
          metadata: { lockupMetadataViewModel: { title: { content: title } } },
        },
      },
    },
  }
}

function page(...videos) {
  return `<script>var ytInitialData = ${JSON.stringify({ contents: videos })};</script>`
}

test('prefers the views of Earth, whatever the order', () => {
  expect(findStream(page(video('-7rurBIgjgw', STATION), video('1NnJYU17ulc', HD)))).toBe('1NnJYU17ulc')
})

test('takes the other station stream when the views of Earth are off', () => {
  expect(findStream(page(video('1NnJYU17ulc', HD, false), video('-7rurBIgjgw', STATION)))).toBe('-7rurBIgjgw')
})

test('gives null when no station stream is live', () => {
  const launch = video('CkgYbtpew7E', 'Artemis launch')
  expect(findStream(page(launch, video('1NnJYU17ulc', HD, false)))).toBeNull()
})

test.each([
  ['no data', '<html></html>'],
  ['no videos', page()],
])('throws on a page with %s, so a redesign is not taken for "off"', (_case, html) => {
  expect(() => findStream(html)).toThrow()
})
