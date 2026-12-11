import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'

// Vital Voyager documentation site.
// Edit any page in docs/ (Markdown). Add a new page to the sidebar below to make it appear in the menu.
export default withMermaid(
  defineConfig({
    title: 'Vital Voyager Docs',
    description: 'Architecture, setup and operations guide for the Vital Voyager members app',
    cleanUrls: true,
    // known-issues.md is hidden for now. Remove it from this list to bring the page back
    // (and add { text: 'Known Issues', link: '/known-issues' } to nav).
    srcExclude: ['known-issues.md'],
    lastUpdated: true,
    ignoreDeadLinks: false,

    themeConfig: {
      // Top navigation tabs
      nav: [
        { text: 'Guide', link: '/guide/introduction', activeMatch: '/guide/' },
        { text: 'Setup & Deploy', link: '/setup/quick-start', activeMatch: '/setup/' },
        { text: 'Modules', link: '/modules/authentication', activeMatch: '/modules/' },
        { text: 'Reference', link: '/reference/database', activeMatch: '/reference/' },
        { text: 'Client Q&A', link: '/client-qa' }
      ],

      // Left-hand menu, one per tab
      sidebar: {
        '/guide/': [
          {
            text: 'Guide',
            items: [
              { text: 'Introduction', link: '/guide/introduction' },
              { text: 'Tech Stack', link: '/guide/tech-stack' },
              { text: 'How Webflow Fits In', link: '/guide/webflow-integration' },
              { text: 'Project Structure', link: '/guide/project-structure' }
            ]
          }
        ],
        '/setup/': [
          {
            text: 'Setup & Deploy',
            items: [
              { text: 'Quick Start (Existing Accounts)', link: '/setup/quick-start' },
              { text: 'Install on Webflow Cloud (From Scratch)', link: '/setup/webflow-cloud' },
              { text: 'Local Development', link: '/setup/local-development' },
              { text: 'Environment Variables', link: '/setup/environment-variables' },
              { text: 'Stripe, Supabase & Webflow Settings', link: '/setup/external-services' },
              { text: 'Deploying & Maintenance', link: '/setup/deployment' },
              { text: 'Hand Over the GitHub Repo', link: '/setup/github-handover' },
              { text: 'Troubleshooting', link: '/setup/troubleshooting' }
            ]
          }
        ],
        '/modules/': [
          {
            text: 'Modules',
            items: [
              { text: 'Authentication', link: '/modules/authentication' },
              { text: 'Billing & Stripe', link: '/modules/billing' },
              { text: 'Content Gating & Previews', link: '/modules/gating' },
              { text: 'Dashboard & Profile', link: '/modules/dashboard' },
              { text: 'Lead Capture', link: '/modules/leads' },
              { text: 'Admin Panel', link: '/modules/admin' }
            ]
          }
        ],
        '/reference/': [
          {
            text: 'Reference',
            items: [
              { text: 'Database Schema', link: '/reference/database' },
              { text: 'API Routes', link: '/reference/api-routes' },
              { text: 'Gating Attributes', link: '/reference/gating-attributes' }
            ]
          }
        ]
      },

      search: { provider: 'local' },

      editLink: {
        pattern: 'https://github.com/WebsiteSquirrel/vital-voyager/edit/main/docs/:path',
        text: 'Edit this page on GitHub'
      },

      socialLinks: [{ icon: 'github', link: 'https://github.com/WebsiteSquirrel/vital-voyager' }],

      outline: { level: [2, 3], label: 'On this page' },

      footer: {
        message: 'Internal documentation for the Vital Voyager members app.'
      }
    },

    mermaid: {},

    // Keep the app's Tailwind PostCSS config (repo root) out of the docs build
    vite: {
      css: { postcss: {} },
      // Pre-bundle CommonJS dependencies used by the Mermaid diagram plugin,
      // otherwise `npm run dev` shows a blank page
      optimizeDeps: {
        include: [
          'vitepress-plugin-mermaid > fastdom',
          'mermaid',
          'dayjs',
          'debug',
          '@braintree/sanitize-url',
          'cytoscape',
          'cytoscape-cose-bilkent'
        ]
      }
    }
  })
)
