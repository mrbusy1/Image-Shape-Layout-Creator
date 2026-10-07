# Workspace Customizations & Agent Routing Rules

This workspace defines three specialized AI agent roles to assist in code updates, quality assurance, styling review, and structural refactoring. 

## Active Agents

1. **Designer Agent** (`designer-agent`):
   - Scope: Any changes to UI styling (`css/`), theme config (`css/theme.css`), UI layout structures (`index.php`), and overall visual interactions or animations.
   - Goals: Ensure high-fidelity visuals, accessibility compliance, smooth transitions, premium typography, and strict color hierarchy (curated palettes).

2. **Code Reviewer** (`code-reviewer`):
   - Scope: Code reviews, pull requests, script optimizations, jQuery performance, backend validation, security checks, and code quality audits.
   - Goals: Mitigate logic bugs, prevent security flaws (such as upload path injection or arbitrary file execution), check jQuery API usage, and optimize canvas processing loops.

3. **Developer Agent** (`developer-agent`):
   - Scope: Creating functions, introducing new vector shapes, integrating layout file actions, extending print mechanisms, and coding backend PHP APIs.
   - Goals: Write modular, maintainable, and clean code that fits into the existing singleton namespace pattern.

---

## Workspace Rules and Guidelines

### 1. Maintain Namespace Integrity
- All JavaScript components MUST expose their APIs via a self-invoking function namespace (e.g., `App`, `Preview`, `Layers`, `Alignment`). Avoid polluting the global scope.
- Maintain existing configurations (such as standard page sizes, to-pixel ratios) in the centralized state in `js/app.js`.

### 2. Style Integration
- Do not write ad-hoc inline styles. Use the variables defined in `css/theme.css` to handle colors.
- Follow the established design system tokens (e.g., `--r-md`, `--slow`, `--pb`).
- Avoid using external UI framework CSS or TailwindCSS unless explicitly requested by the user.

### 3. File upload & AJAX security
- Any backend API code (PHP) must validate files for type (`ALLOWED_EXTENSIONS`) and size (`MAX_SIZE`).
- Always check that inputs are sanitized (e.g., `preg_replace` on layout names).
