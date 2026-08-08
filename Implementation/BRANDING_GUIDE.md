# SBPlab Branding Guide for HTML Emails

This document outlines the official style references and design guidelines to ensure all HTML email communications remain on-brand for **SBPlab** (Salon Barber Premium Lab).

## 1. Color Palette

Our email design follows a dark, luxurious aesthetic consistent with our web application.

| Element | Hex Code | Usage |
|---------|----------|-------|
| **Background (Body)** | `#030001` | The main outer background color of the email. |
| **Container (Content)** | `#111111` | The background color of the main content wrapper. |
| **Details Box (Highlight)** | `#1A1A1A` | Secondary background for callouts or booking details. |
| **Borders** | `#333333` | Subtle borders for containers and detail boxes. |
| **Primary Text** | `#F5F0EB` | Main paragraph and heading text. |
| **Secondary Text (Muted)** | `#796F76` | Used for labels, footers, and less important text. |
| **Accent (Gold)** | `#C9A96E` | Used for logos, links, highlights, and primary actions. |
| **Success/Confirm** | `#4ADE80` | Used for positive status updates (e.g., booking confirmed). |
| **Error/Cancel** | `#F87171` | Used for negative status updates (e.g., booking cancelled). |

## 2. Typography

Emails should fallback to safe web fonts if web fonts are not supported by the email client.

* **Headings & Logo (`font-display`)**: 
  * Primary: `'Playfair Display', serif`
  * Fallbacks: `Georgia, serif`
* **Body Text (`font-sans`)**:
  * Primary: `'Inter', sans-serif`
  * Fallbacks: `Arial, Helvetica, sans-serif`

## 3. Structural Guidelines

* **Max Width**: The main container should have a `max-width` of **600px**.
* **Centering**: Use `margin: 0 auto;` on the main container to center it in the email client.
* **Padding**: 
  * Body: `40px 20px`
  * Container: `40px`
  * Details Box: `20px`
* **Border Radius**: 
  * Main Container: `8px`
  * Details Box: `6px`

## 4. CSS Snippet Reference

For quick styling, you can use the following inline CSS references for your base HTML structure:

```css
body { 
  font-family: 'Inter', Arial, sans-serif; 
  background-color: #030001; 
  color: #F5F0EB; 
  margin: 0; 
  padding: 40px 20px; 
}
.container { 
  max-width: 600px; 
  margin: 0 auto; 
  background-color: #111111; 
  border: 1px solid #333333; 
  border-radius: 8px; 
  padding: 40px; 
}
.logo { 
  font-family: 'Playfair Display', Georgia, serif; 
  font-size: 28px; 
  font-weight: bold; 
  color: #C9A96E; 
  text-align: center; 
  margin-bottom: 30px; 
  letter-spacing: 2px; 
}
.content { 
  line-height: 1.6; 
  color: #DDDDDD; 
}
.footer { 
  margin-top: 40px; 
  padding-top: 20px; 
  border-top: 1px solid #333333; 
  text-align: center; 
  font-size: 12px; 
  color: #796F76; 
}
.highlight { 
  color: #C9A96E; 
  font-weight: bold; 
}
.details-box { 
  background-color: #1a1a1a; 
  border: 1px solid #333333; 
  padding: 20px; 
  border-radius: 6px; 
  margin: 20px 0; 
}
.details-row { 
  margin-bottom: 10px; 
}
.details-label { 
  color: #796F76; 
  font-size: 12px; 
  text-transform: uppercase; 
  letter-spacing: 1px; 
  display: block; 
  margin-bottom: 4px; 
}
.details-value { 
  color: #F5F0EB; 
  font-size: 16px; 
}
```

*Note: Always use inline styles or embedded `<style>` tags in the `<head>` to ensure maximum compatibility across different email clients.*
