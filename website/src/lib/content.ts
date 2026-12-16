import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import matter from 'gray-matter';
import { Marked, Renderer } from 'marked';

export const repositoryUrl = 'https://github.com/hard-rox/dotnet-rest-api';
export const installCommand = 'npx skills add hard-rox/dotnet-rest-api --skill minimal-rest-api rest-review';
export const href = (path = '') => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;

const definitions = [
  { slug: 'minimal-rest-api', title: 'Minimal APIs', category: 'Build', summary: 'Focused endpoints. Explicit contracts. Less ceremony.', prompt: 'Use minimal-rest-api to add a paginated products endpoint.' },
  { slug: 'mvc-rest-api', title: 'MVC controllers', category: 'Build', summary: 'New resources, with your controller conventions intact.', prompt: 'Use mvc-rest-api to add a books controller following the existing API conventions.' },
  { slug: 'rest-review', title: 'REST review', category: 'Review', summary: 'Find contract, security, and HTTP test gaps. Read-only.', prompt: 'Use rest-review to review my controllers and report REST and HTTP test gaps without editing files.' },
  { slug: 'rest-init', title: 'Project initialization', category: 'Start', summary: 'Start a Minimal API with OpenAPI and Scalar.', prompt: 'Use rest-init to create a new .NET Minimal API project with OpenAPI and Scalar.' },
  { slug: 'rest-convert', title: 'Controller conversion', category: 'Migrate', summary: 'Move selected controllers. Preserve their HTTP contracts.', prompt: 'Use rest-convert to migrate the selected controller to Minimal APIs without changing its HTTP contract.' },
];

function renderer(sourcePath: string) {
  return new Marked({
    renderer: {
      code(token) {
        const code = Renderer.prototype.code.call(this, token).replace('<pre>', '<pre tabindex="0">');
        const encoded = Buffer.from(token.text, 'utf8').toString('base64');
        return `<div class="not-prose code-viewer my-6">${code}<button class="copy-button font-sans text-xs" type="button" data-copy-base64="${encoded}" aria-label="Copy code block" title="Copy code block">Copy</button></div>`;
      },
      link(token) {
        if (!/^(https?:|mailto:|#)/.test(token.href)) {
          token.href = new URL(token.href, `${repositoryUrl}/blob/main/${sourcePath}`).href;
        }
        return false;
      },
      image(token) {
        if (!/^https?:/.test(token.href)) {
          token.href = new URL(token.href, `${repositoryUrl}/raw/refs/heads/main/${sourcePath}`).href;
        }
        return false;
      },
      heading(token) {
        return token.depth === 1 ? '' : false;
      },
    },
  });
}

export const skills = await Promise.all(definitions.map(async (definition) => {
  const file = `skills/${definition.slug}/SKILL.md`;
  const source = await readFile(resolve(process.cwd(), '..', file), 'utf8');
  const { data, content } = matter(source);
  if (data.name !== definition.slug || typeof data.description !== 'string') {
    throw new Error(`Invalid skill metadata: ${file}`);
  }
  return { ...definition, description: data.description.trim(), html: await renderer(file).parse(content) };
}));

const readme = await readFile(resolve(process.cwd(), '..', 'README.md'), 'utf8');
const tokens = new Marked().lexer(readme);
let include = false;
const installation = tokens.filter((token) => {
  if (token.type === 'heading' && token.depth === 2) {
    include = ['Install', 'Manual installation', 'Migrate from aspnet-rest-api'].includes(token.text);
  }
  return include;
});
export const installationHtml = await renderer('README.md').parse(installation.map((token) => token.raw).join(''));
