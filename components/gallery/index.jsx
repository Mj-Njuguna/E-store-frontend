"use client";

import NextImage from "next/image";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import PropTypes from "prop-types";

import { ImagePropType } from "@/types";
import { cn } from "@/lib/utils";

/**
 * Product photos. Thumbnails only appear when there is more than one photo.
 */
const Gallery = ({ images = [], name = "" }) => {
  if (images.length === 0) {
    return <div className="aspect-square border border-ink bg-[#ECEEEE]" />;
  }

  return (
    <TabGroup className="flex flex-col gap-3">
      <TabPanels className="border border-ink bg-[#ECEEEE]">
        {images.map((image, i) => (
          <TabPanel key={image.id} className="relative aspect-square">
            <NextImage
              fill
              priority={i === 0}
              src={image.url}
              alt={i === 0 ? name : `${name}, photo ${i + 1}`}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </TabPanel>
        ))}
      </TabPanels>
      {images.length > 1 && (
        <TabList className="grid grid-cols-5 gap-3">
          {images.map((image, i) => (
            <Tab
              key={image.id}
              aria-label={`Photo ${i + 1}`}
              className={({ selected }) =>
                cn(
                  "relative aspect-square border bg-[#ECEEEE]",
                  selected ? "border-ink outline outline-2 outline-box" : "border-ink/30"
                )
              }
            >
              <NextImage fill src={image.url} alt="" sizes="10vw" className="object-cover" />
            </Tab>
          ))}
        </TabList>
      )}
    </TabGroup>
  );
};

Gallery.propTypes = {
  images: PropTypes.arrayOf(ImagePropType),
  name: PropTypes.string,
};

export default Gallery;
