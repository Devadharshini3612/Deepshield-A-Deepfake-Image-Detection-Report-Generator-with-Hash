"""
Dataset loader for FaceForensics++ and DFDC datasets
"""
import os
from torch.utils.data import Dataset
from PIL import Image
import json

class DeepfakeDataset(Dataset):
    """
    Dataset for loading deepfake images
    
    Expected directory structure:
    dataset/
        real/
            image1.jpg
            image2.jpg
        fake/
            image1.jpg
            image2.jpg
    """
    
    def __init__(self, root_dir, transform=None):
        self.root_dir = root_dir
        self.transform = transform
        self.samples = []
        self.labels = []
        
        # Load real images (label 0)
        real_dir = os.path.join(root_dir, 'real')
        if os.path.exists(real_dir):
            for img_name in os.listdir(real_dir):
                if img_name.lower().endswith(('.jpg', '.jpeg', '.png')):
                    self.samples.append(os.path.join(real_dir, img_name))
                    self.labels.append(0)  # Real = 0
        
        # Load fake images (label 1)
        fake_dir = os.path.join(root_dir, 'fake')
        if os.path.exists(fake_dir):
            for img_name in os.listdir(fake_dir):
                if img_name.lower().endswith(('.jpg', '.jpeg', '.png')):
                    self.samples.append(os.path.join(fake_dir, img_name))
                    self.labels.append(1)  # Fake = 1
        
        print(f"Loaded {len(self.samples)} images ({self.labels.count(0)} real, {self.labels.count(1)} fake)")
    
    def __len__(self):
        return len(self.samples)
    
    def __getitem__(self, idx):
        img_path = self.samples[idx]
        label = self.labels[idx]
        
        # Load image
        image = Image.open(img_path).convert('RGB')
        
        # Apply transforms
        if self.transform:
            image = self.transform(image)
        
        return image, label

class FaceForensicsDataset(Dataset):
    """
    Specialized loader for FaceForensics++ dataset
    """
    
    def __init__(self, root_dir, manipulation_type='all', transform=None):
        """
        Args:
            root_dir: Path to FaceForensics++ dataset
            manipulation_type: 'Deepfakes', 'Face2Face', 'FaceSwap', 'NeuralTextures', or 'all'
            transform: Image transformations
        """
        self.root_dir = root_dir
        self.transform = transform
        self.samples = []
        self.labels = []
        
        # Load original (real) videos
        original_dir = os.path.join(root_dir, 'original_sequences', 'youtube', 'c23', 'images')
        if os.path.exists(original_dir):
            self._load_images_from_dir(original_dir, label=0)
        
        # Load manipulated videos
        manipulation_types = ['Deepfakes', 'Face2Face', 'FaceSwap', 'NeuralTextures']
        
        if manipulation_type != 'all':
            manipulation_types = [manipulation_type]
        
        for manip_type in manipulation_types:
            manip_dir = os.path.join(root_dir, 'manipulated_sequences', manip_type, 'c23', 'images')
            if os.path.exists(manip_dir):
                self._load_images_from_dir(manip_dir, label=1)
    
    def _load_images_from_dir(self, directory, label):
        """Load all images from directory"""
        for video_folder in os.listdir(directory):
            video_path = os.path.join(directory, video_folder)
            if os.path.isdir(video_path):
                for img_name in os.listdir(video_path):
                    if img_name.lower().endswith(('.jpg', '.jpeg', '.png')):
                        self.samples.append(os.path.join(video_path, img_name))
                        self.labels.append(label)
    
    def __len__(self):
        return len(self.samples)
    
    def __getitem__(self, idx):
        img_path = self.samples[idx]
        label = self.labels[idx]
        
        image = Image.open(img_path).convert('RGB')
        
        if self.transform:
            image = self.transform(image)
        
        return image, label
