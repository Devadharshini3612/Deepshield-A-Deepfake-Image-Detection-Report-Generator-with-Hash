"""
Create simple icon files for the Chrome extension
"""
from PIL import Image, ImageDraw, ImageFont
import os

def create_icon(size, filename):
    """Create a simple shield icon"""
    # Create image with transparent background
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Draw shield shape (red gradient)
    padding = size // 8
    
    # Shield body
    points = [
        (size // 2, padding),  # Top center
        (size - padding, padding + size // 4),  # Top right
        (size - padding, size - padding - size // 4),  # Bottom right
        (size // 2, size - padding),  # Bottom center
        (padding, size - padding - size // 4),  # Bottom left
        (padding, padding + size // 4),  # Top left
    ]
    
    # Draw filled shield
    draw.polygon(points, fill=(255, 107, 107, 255), outline=(238, 90, 111, 255))
    
    # Draw checkmark or shield symbol
    if size >= 48:
        # Draw "DF" text for Deepfake
        try:
            font_size = size // 3
            # Try to use a default font
            font = ImageFont.truetype("arial.ttf", font_size)
        except:
            font = ImageFont.load_default()
        
        text = "🛡"
        # Get text bounding box
        bbox = draw.textbbox((0, 0), text, font=font)
        text_width = bbox[2] - bbox[0]
        text_height = bbox[3] - bbox[1]
        
        # Center text
        x = (size - text_width) // 2
        y = (size - text_height) // 2
        
        draw.text((x, y), text, fill=(255, 255, 255, 255), font=font)
    
    # Save
    img.save(filename, 'PNG')
    print(f"✓ Created {filename}")

# Create icons directory
os.makedirs('extension/icons', exist_ok=True)

# Create icons in different sizes
create_icon(16, 'extension/icons/icon16.png')
create_icon(48, 'extension/icons/icon48.png')
create_icon(128, 'extension/icons/icon128.png')

print("\n✅ All icons created successfully!")
