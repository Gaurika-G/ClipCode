export const sampleClips = [
  {
    id: 'clip-navbar',
    name: 'Navbar',
    description: 'Sticky navigation bar with logo and links',
    language: 'jsx',
    color: '#7b5ea7',
    code: `import { useState } from 'react'

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      height: '60px',
      background: '#fff',
      borderBottom: '1px solid #eee',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <a href="/" style={{ fontWeight: 700, fontSize: '20px', color: '#111', textDecoration: 'none' }}>
        MyApp
      </a>

      <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
        <a href="/features" style={{ color: '#555', textDecoration: 'none', fontSize: '14px' }}>Features</a>
        <a href="/pricing"  style={{ color: '#555', textDecoration: 'none', fontSize: '14px' }}>Pricing</a>
        <a href="/about"   style={{ color: '#555', textDecoration: 'none', fontSize: '14px' }}>About</a>
        <button style={{
          padding: '8px 18px',
          background: '#6366f1',
          color: '#fff',
          border: 'none',
          borderRadius: '6px',
          fontSize: '14px',
          fontWeight: 600,
          cursor: 'pointer',
        }}>
          Get Started
        </button>
      </div>
    </nav>
  )
}
`,
  },
  {
    id: 'clip-hero',
    name: 'Hero Section',
    description: 'Full-width hero with headline, subtext, and CTA buttons',
    language: 'jsx',
    color: '#4f86c6',
    code: `export function HeroSection() {
  return (
    <section style={{
      minHeight: '80vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: '60px 24px',
      background: 'linear-gradient(135deg, #f0f4ff 0%, #fff 100%)',
    }}>
      <span style={{
        display: 'inline-block',
        background: '#ede9fe',
        color: '#7c3aed',
        padding: '4px 14px',
        borderRadius: '99px',
        fontSize: '13px',
        fontWeight: 600,
        marginBottom: '20px',
      }}>
        New: AI-powered editing ✨
      </span>

      <h1 style={{
        fontSize: 'clamp(36px, 6vw, 72px)',
        fontWeight: 800,
        lineHeight: 1.1,
        color: '#0f0f12',
        maxWidth: '700px',
        marginBottom: '20px',
      }}>
        Build faster with AI
      </h1>

      <p style={{
        fontSize: '18px',
        color: '#666',
        maxWidth: '520px',
        lineHeight: 1.6,
        marginBottom: '36px',
      }}>
        Stop wasting time on repetitive tasks. Let AI handle the boilerplate
        while you focus on what actually matters.
      </p>

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button style={{
          padding: '14px 28px',
          background: '#6366f1',
          color: '#fff',
          border: 'none',
          borderRadius: '8px',
          fontSize: '16px',
          fontWeight: 700,
          cursor: 'pointer',
        }}>
          Start for free
        </button>
        <button style={{
          padding: '14px 28px',
          background: 'transparent',
          color: '#6366f1',
          border: '1.5px solid #6366f1',
          borderRadius: '8px',
          fontSize: '16px',
          fontWeight: 600,
          cursor: 'pointer',
        }}>
          See demo →
        </button>
      </div>
    </section>
  )
}
`,
  },
  {
    id: 'clip-input-bar',
    name: 'Input Bar',
    description: 'Search input with icon, clear button, and submit',
    language: 'jsx',
    color: '#3faa6e',
    code: `import { useState } from 'react'

export function InputBar({ onSearch, placeholder = 'Search...' }) {
  const [value, setValue] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (value.trim()) onSearch?.(value.trim())
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        background: '#f8f9fa',
        border: '1.5px solid #e0e0e0',
        borderRadius: '12px',
        padding: '8px 12px',
        maxWidth: '480px',
        width: '100%',
        transition: 'border-color 0.2s, box-shadow 0.2s',
      }}
      onFocus={e => {
        e.currentTarget.style.borderColor = '#6366f1'
        e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)'
      }}
      onBlur={e => {
        e.currentTarget.style.borderColor = '#e0e0e0'
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
      <input
        type="text"
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder={placeholder}
        style={{
          flex: 1,
          border: 'none',
          background: 'transparent',
          fontSize: '14px',
          color: '#333',
          outline: 'none',
        }}
      />
      {value && (
        <button
          type="button"
          onClick={() => setValue('')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#bbb', fontSize: '18px', lineHeight: 1 }}
        >
          ×
        </button>
      )}
      <button
        type="submit"
        style={{
          padding: '6px 14px',
          background: '#6366f1',
          color: '#fff',
          border: 'none',
          borderRadius: '8px',
          fontSize: '13px',
          fontWeight: 600,
          cursor: 'pointer',
          whiteSpace: 'nowrap',
        }}
      >
        Search
      </button>
    </form>
  )
}
`,
  },
  {
    id: 'clip-card',
    name: 'Card Component',
    description: 'Content card with image area, title, description, and link',
    language: 'jsx',
    color: '#d97c3a',
    code: `export function Card({ title, description, tag, href = '#' }) {
  return (
    <div
      style={{
        background: '#fff',
        border: '1px solid #eee',
        borderRadius: '12px',
        overflow: 'hidden',
        width: '300px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        transition: 'transform 0.2s, box-shadow 0.2s',
        cursor: 'pointer',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-4px)'
        e.currentTarget.style.boxShadow = '0 10px 28px rgba(0,0,0,0.1)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'
      }}
    >
      <div style={{
        height: '160px',
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'rgba(255,255,255,0.3)',
        fontSize: '48px',
      }}>
        □
      </div>

      <div style={{ padding: '16px' }}>
        {tag && (
          <span style={{
            fontSize: '11px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.8px',
            color: '#7c3aed',
          }}>
            {tag}
          </span>
        )}
        <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#111', margin: '6px 0 8px' }}>
          {title}
        </h3>
        <p style={{ fontSize: '13px', color: '#666', lineHeight: 1.5, marginBottom: '16px' }}>
          {description}
        </p>
        <a href={href} style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          fontSize: '13px',
          fontWeight: 600,
          color: '#6366f1',
          textDecoration: 'none',
        }}>
          Learn more →
        </a>
      </div>
    </div>
  )
}
`,
  },
  {
    id: 'clip-footer',
    name: 'Footer',
    description: 'Site footer with link columns and copyright line',
    language: 'jsx',
    color: '#c44f6b',
    code: `export function Footer() {
  const links = {
    Product:  ['Features', 'Pricing', 'Changelog', 'Roadmap'],
    Company:  ['About', 'Blog', 'Careers', 'Press'],
    Legal:    ['Privacy', 'Terms', 'Cookies'],
  }

  return (
    <footer style={{
      background: '#0f0f12',
      color: '#aaa',
      padding: '60px 24px 32px',
    }}>
      <div style={{
        maxWidth: '1100px',
        margin: '0 auto',
        display: 'flex',
        gap: '40px',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: '48px',
      }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: '20px', color: '#fff', marginBottom: '10px' }}>
            MyApp
          </div>
          <div style={{ fontSize: '13px', maxWidth: '220px', lineHeight: 1.6 }}>
            Building better software, one clip at a time.
          </div>
        </div>

        {Object.entries(links).map(([group, items]) => (
          <div key={group}>
            <div style={{
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '1px',
              textTransform: 'uppercase',
              color: '#555',
              marginBottom: '14px',
            }}>
              {group}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {items.map(item => (
                <a key={item} href="#" style={{ fontSize: '13px', color: '#888', textDecoration: 'none' }}>
                  {item}
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div style={{
        borderTop: '1px solid #222',
        paddingTop: '24px',
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '12px',
        maxWidth: '1100px',
        margin: '0 auto',
      }}>
        <span>© 2025 MyApp. All rights reserved.</span>
        <span>Made with ♥</span>
      </div>
    </footer>
  )
}
`,
  },
]
