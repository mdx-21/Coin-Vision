
#ITI Project Team
#Attention : Pour exécuter l'application, double-cliquez sur "Run-8000-port.bat"
#Si le port 8000 ne démarre pas, veuillez désinstaller la bibliothèque Tkinter.

from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
from PIL import Image
import numpy as np
from skimage import io, color
import scipy.ndimage as ndi
from skimage import measure, morphology
from skimage.segmentation import watershed
from scipy.ndimage import distance_transform_edt
import os
import base64
from io import BytesIO
app = Flask(__name__)
CORS(app)

#****************************all the functions********************************

def manual_gaussian_blur(image, sigma):
    kernel_size = int(2 * np.ceil(3 * sigma) + 1)
    kernel_range = np.arange(-kernel_size // 2 + 1, kernel_size // 2 + 1)
    x, y = np.meshgrid(kernel_range, kernel_range)
    kernel = np.exp(-(x**2 + y**2) / (2 * sigma**2))
    kernel /= kernel.sum()
    return ndi.convolve(image, kernel, mode='reflect')

def manual_median_filter(image, window_size):
    padded_image = np.pad(image, pad_width=window_size//2, mode='edge')
    filtered_image = np.zeros_like(image)
    for i in range(image.shape[0]):
        for j in range(image.shape[1]):
            window = padded_image[i:i+window_size, j:j+window_size]
            filtered_image[i, j] = np.median(window)
    return filtered_image

def manual_otsu_threshold(image):
    histogram, bin_edges = np.histogram(image, bins=256, range=(0, 1))
    total_pixels = image.size
    max_variance = -1
    threshold = 0
    for t in range(1, 256):
        q1 = np.sum(histogram[:t]) / total_pixels
        q2 = 1 - q1
        if q1 == 0 or q2 == 0:
            continue
        mean1 = np.sum(np.arange(t) * histogram[:t]) / (q1 * total_pixels)
        mean2 = np.sum(np.arange(t, 256) * histogram[t:]) / (q2 * total_pixels)
        variance = q1 * q2 * (mean1 - mean2) ** 2
        if variance > max_variance:
            max_variance = variance
            threshold = t
    return threshold / 255

def manual_equalize_adapthist(image, clip_limit=0.03):
    histogram, bin_edges = np.histogram(image, bins=256, range=(0, 1))
    cdf = np.cumsum(histogram)
    cdf_normalized = cdf / cdf[-1]
    equalized = np.interp(image.flat, bin_edges[:-1], cdf_normalized)
    return equalized.reshape(image.shape)

def count_coins(image):
    smoothed = manual_median_filter(image, window_size=15)  # Filtrage médian
    blurred = manual_gaussian_blur(smoothed, sigma=3)  # Flou gaussien
    threshold_dynamic = manual_otsu_threshold(blurred)  # Seuil adaptatif (Otsu)
    binary = blurred > threshold_dynamic  # Binarisation
    inverted_binary = ~binary  # Inversion des couleurs
    dilated_image = ndi.binary_dilation(inverted_binary, structure=np.ones((5,5)))  # Dilatation
    cleaned = ndi.binary_erosion(dilated_image, structure=np.ones((10,10)))  # Érosion
    filled = ndi.binary_fill_holes(cleaned)  # Remplissage des trous

    # Direct labeling of connected components
    labeled_image, num_labels = ndi.label(filled)
    regions = measure.regionprops(labeled_image)  # Propriétés des régions

    coin_count = 0
    circular_coins = np.zeros_like(labeled_image)
    coin_data = {'small': 0, 'medium': 0, 'large': 0}
    for region in regions:
        if region.area > 500:
            circularity = 4 * np.pi * region.area / (region.perimeter ** 2)
            if 0.6 <= circularity <= 1.3:
                circular_coins[labeled_image == region.label] = 1
                coin_count += 1
                diameter = np.sqrt(4 * region.area / np.pi)
                if diameter < 50:
                    coin_data['small'] += 1
                elif 50 <= diameter < 100:
                    coin_data['medium'] += 1
                else:
                    coin_data['large'] += 1
    return coin_count, circular_coins, coin_data
# **************************************************************************************** 


@app.route('/Count-Coins', methods=['POST'])
def Count_Coins():
    try:
        if 'image' not in request.files:
            return jsonify({"error": "No image uploaded"}), 400

        file = request.files['image']
        # Get the additional variable
        
        if file.filename == '':
                return jsonify({"error": "No selected file"}), 400
        
        if file.filename.endswith(('.png', '.jpg', '.jpeg')): 
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            new_filename = f"image_{timestamp}.png"  
            img_used_dir = "Plugin/Images Used For App"
            temp_image_path = os.path.join(img_used_dir, new_filename)
            file.save(temp_image_path) #save the uploaded images !
            Images=[]
            image = io.imread(temp_image_path)
            gray = color.rgb2gray(image)
            Images.append(('Original Image',gray))
            enhanced_gray = manual_equalize_adapthist(gray, clip_limit=0.03)
            Images.append(('Enhanced Image (Contrast)',enhanced_gray))
            median_filtered = manual_median_filter(enhanced_gray, window_size=5)
            Images.append(('After Median Filter',median_filtered))
            gaussian_blurred = manual_gaussian_blur(median_filtered, sigma=3)
            Images.append(('After Gaussian Blur',gaussian_blurred))
            threshold = manual_otsu_threshold(gaussian_blurred)
            binary_image = gaussian_blurred > threshold
            Images.append(('After Otsu Thresholding',binary_image))
            coin_count, processed_image, coin_data = count_coins(enhanced_gray)
            Images.append((f'Detected Coins {coin_count}',processed_image))
            
            report = (
            f"=== Coin Counter Tool ===\n"
            f"Coin Counting Report\n"
            f"=======================\n"
            f"Total Coins Detected: {coin_data['small'] + coin_data['medium'] + coin_data['large']}\n"
            f"Small Coins: {coin_data['small']}\n"
            f"Medium Coins: {coin_data['medium']}\n"
            f"Large Coins: {coin_data['large']}\n"
            f"=======================\n" 
            )
            # Convert the processed image to base64
            ImagesB64=[]
            for name, img in Images:
                 # Convert NumPy array to PIL Image
                img_pil = Image.fromarray((img * 255).astype(np.uint8))  # Scale to 255 for uint8 type
                buffered = BytesIO()
                img_pil.save(buffered, format="PNG")
                Processed_image64 = base64.b64encode(buffered.getvalue()).decode("utf-8")
                ImagesB64.append({'name':name , 'image':Processed_image64})
            return jsonify({"result": coin_count,
                            "Coin_Data":report,'process_imgs':ImagesB64})
    except Exception as e:
        print("Error occurred:", str(e))  # Log the error
        return jsonify({"error": "An error occurred: " + str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True)

#End
#=================================================================================================================================