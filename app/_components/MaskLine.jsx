// One line of a [data-split] heading. The outer span clips, the inner one rises into view (see Motion.jsx).
export default function MaskLine({ index = 0, children }) {
  return (
    <span className='mask-line'>
      <span style={index ? { '--line': index } : undefined}>{children}</span>
    </span>
  )
}
