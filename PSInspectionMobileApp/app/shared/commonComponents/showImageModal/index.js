import React from 'react';
import ImageViewing from 'react-native-image-viewing';

const ShowImageModal = ({showModal, setModal, selectedImage, allImages = []}) => {
  const imageData = allImages?.map(uri => ({uri}));
  const selectedIndex = allImages?.indexOf(selectedImage); // find index from URI
  return (
    <ImageViewing
      images={imageData}
      imageIndex={selectedIndex >= 0 ? selectedIndex : 0}
      visible={showModal}
      onRequestClose={() => setModal(false)}
    />
  );
};

export default ShowImageModal;
