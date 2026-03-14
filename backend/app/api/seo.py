from fastapi import APIRouter
from fastapi.responses import PlainTextResponse, Response

from app.config import settings

router = APIRouter(tags=["seo"])


@router.get("/robots.txt", response_class=PlainTextResponse)
async def robots_txt():
    return f"""User-agent: *
Allow: /
Disallow: /dashboard
Disallow: /admin
Disallow: /api/

Sitemap: {settings.app_url}/sitemap.xml
"""


@router.get("/sitemap.xml", response_class=Response)
async def sitemap_xml():
    urls = [
        "",
        "/pricing",
        "/login",
    ]

    xml_entries = []
    for url in urls:
        xml_entries.append(
            f"""  <url>
    <loc>{settings.app_url}{url}</loc>
    <changefreq>weekly</changefreq>
    <priority>{"1.0" if url == "" else "0.8"}</priority>
  </url>"""
        )

    xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
{chr(10).join(xml_entries)}
</urlset>"""

    return Response(content=xml, media_type="application/xml")
