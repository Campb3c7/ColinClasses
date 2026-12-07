/* DIP Lecture 1: Course info + DIP Introduction (lecture1A-2025.pdf, lecture1B.pdf).
   Almost all of this deck is application pictures (gamma-ray, X-ray, satellite...). Anna: don't waste time on it.
   Kept: the definition of a digital image, the three processing levels, enhancement vs restoration, the EM order. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;

  Course.lecture("dip", {
    id: "l1", n: 1, title: "What digital image processing is",
    blurb: "Short on purpose. The deck is mostly example pictures; only a few definitions are worth points.",
    tiers: {
      t1: {
        chunks: [
          { id: "image", title: "What a digital image is", goal: "Know the words: f(x,y), pixel, sampling, quantization.",
            pages: [
              { title: "An image is a function", fig: { type: "grid", rows: [[12, 40, 95, 160], [30, 88, 170, 220], [55, 140, 210, 250]], hi: { "1,2": "a" }, caption: "A tiny digital image: each box is a pixel. The highlighted pixel is at (x, y) = (1, 2) and its value is f(1, 2) = 170." },
                html: R`<p>An image is a 2-D function \(f(x, y)\). The pair \((x, y)\) is a <b>spatial coordinate</b> (where), and \(f\) at that point is the <b>intensity</b> or gray level (how bright).</p>
                <p>A real scene is continuous in both space and amplitude. To get a <b>digital image</b> you make both discrete:</p>
                <ul><li><b>Sampling</b> = digitizing the coordinates \(x, y\) (picking a grid of points).</li>
                <li><b>Quantization</b> = digitizing the amplitude \(f\) (rounding each value to one of a few gray levels).</li></ul>
                <p>Each grid point is a <b>pixel</b> (picture element). A pixel has two things: a <b>location</b> and a <b>value</b>.</p>` +
                  h.key(R`Sampling ↔ coordinates. Quantization ↔ amplitude (intensity). This pairing is a favorite true/false question.`) },
              { title: "Low, mid and high level processing", fig: { type: "flow", steps: ["<b>Low</b><br>image → image<br><small>noise removal, sharpening</small>", "<b>Mid</b><br>image → attributes<br><small>segmentation, object recognition</small>", "<b>High</b><br>attributes → understanding<br><small>scene perception, autonomous navigation</small>"] },
                html: R`<p>DIP sits between signal processing (one end) and computer vision (the other end). The lecture splits it into three levels by <b>what goes in and what comes out</b>:</p>
                <ul><li><b>Low level</b>: input and output are both images. Example: removing noise, sharpening.</li>
                <li><b>Mid level</b>: input is an image, output is <b>attributes</b> of the image (edges, regions, object labels). Example: segmentation.</li>
                <li><b>High level</b>: making sense of those attributes. Example: scene understanding.</li></ul>` +
                  h.trap(R`"Noise removal is a mid-level process" is <b>false</b>: it outputs an image, so it is low level.`) }
            ],
            remember: [R`Digital image = sampled coordinates + quantized amplitude. 📝`, R`Pixel = location + value.`, R`Low: image → image. Mid: image → attributes. High: attributes → understanding. 📝`],
            check: [
              Q(R`Digitizing the <b>amplitude</b> (intensity) values of an image is called…`, "Quantization", ["Sampling", "Interpolation", "Registration"], "Sampling digitizes the coordinates; quantization digitizes the amplitude."),
              Q(R`Segmenting an image into objects is which level of processing?`, "Mid level", ["Low level", "High level", "Not image processing"], "Image in, attributes (regions/objects) out = mid level."),
              TF(R`Image sharpening is a low-level process because both its input and output are images.`, true, "Low level = image → image."),
              TF(R`A pixel is defined only by its intensity value.`, false, "A pixel has a location (spatial coordinate) and a value.")
            ] }
        ],
        cards: [
          [R`Sampling vs quantization`, R`<b>Sampling</b> digitizes the coordinates \((x,y)\).<br><b>Quantization</b> digitizes the amplitude \(f\).`],
          [R`What two things does a pixel have?`, R`A location (spatial coordinate) and a value (intensity).`],
          [R`Low-level processing: input → output? Example?`, R`Image → image. Noise removal, sharpening.`],
          [R`Mid-level processing: input → output? Example?`, R`Image → attributes. Segmentation, object recognition.`],
          [R`High-level processing?`, R`Attributes → understanding (scene perception, autonomous navigation).`]
        ]
      },
      t2: {
        chunks: [
          { id: "steps", title: "Enhancement vs restoration, and the EM spectrum", goal: "Two words the whole course uses, plus the order of the EM bands.",
            pages: [
              { title: "Enhancement is subjective, restoration is objective", fig: { type: "vs", items: [["Enhancement", R`<p>Make the result <b>more suitable</b> than the original for a purpose (look better to a person).</p><p><b>Subjective</b>: there is no "correct" answer. (Lecture 3, 4)</p>`], ["Restoration", R`<p>Undo a <b>known degradation</b> using a <b>model</b> of how the image got damaged.</p><p><b>Objective</b>: you try to recover the true original. (Lecture 5)</p>`]] },
                html: R`<p>The "fundamental steps" slide is mostly a picture of boxes, but two of those boxes are the heart of this course and the words matter for true/false:</p>
                <ul><li><b>Image enhancement</b>: improving appearance; the result is "more suitable than the original" for a specific use. Subjective.</li>
                <li><b>Image restoration</b>: improving appearance too, but based on mathematical or probabilistic <b>models of degradation</b>. Objective.</li>
                <li><b>Segmentation</b>: partitioning an image into its constituent parts or objects.</li></ul>` +
                  h.trap(R`"Image enhancement is objective because it is based on a degradation model" is <b>false</b>. That describes restoration.`) },
              { title: "The EM spectrum, in order of energy", fig: { type: "flow", steps: ["Gamma", "X-ray", "Ultraviolet", "Visible", "Infrared", "Microwave", "Radio"], hi: 3, caption: "Left = shortest wavelength, highest frequency, highest photon energy. Right = longest wavelength, lowest energy." },
                html: R`<p>Images come from many sources, mostly the electromagnetic (EM) spectrum. You don't need the application pictures. Just know the order, because Lecture 2 uses it:</p>` +
                  h.F(R`c = \lambda \nu \qquad E = h\nu`) +
                  R`<p>Higher frequency \(\nu\) → shorter wavelength \(\lambda\) → more energy per photon. Gamma rays have the most energy, radio waves the least.</p><p>One pairing per band is enough: gamma (nuclear medicine, PET), X-ray (CT, chest X-ray), visible/IR (cameras, satellites), microwave (radar), radio (MRI).</p>` }
            ],
            remember: [R`Enhancement = subjective, "more suitable". Restoration = objective, model of the degradation. 📝`, R`Segmentation = partition an image into parts/objects.`, R`Gamma → X-ray → UV → visible → IR → microwave → radio: energy goes down, wavelength goes up. \(E = h\nu\), \(c = \lambda\nu\). 📝`],
            check: [
              TF(R`Image restoration is objective because it uses a model of the degradation.`, true, "Restoration models the damage and inverts it; enhancement is subjective."),
              Q(R`Which band has the highest photon energy?`, "Gamma rays", ["Radio waves", "Visible light", "Microwaves"], R`\(E = h\nu\): gamma rays have the highest frequency, so the most energy.`),
              Q(R`MRI images come from which band?`, "Radio", ["X-ray", "Gamma", "Ultraviolet"], "MRI uses radio waves; CT uses X-rays; PET uses gamma rays."),
              TF(R`Longer wavelength means higher photon energy.`, false, R`\(E = h\nu = hc/\lambda\): longer wavelength means lower energy.`)
            ] }
        ],
        cards: [
          [R`Image enhancement vs image restoration`, R`Enhancement: subjective, make it "more suitable". Restoration: objective, model the degradation and undo it.`],
          [R`Segmentation`, R`Partitioning an image into its constituent parts or objects.`],
          [R`EM bands from highest to lowest energy`, R`Gamma, X-ray, UV, visible, IR, microwave, radio.`],
          [R`Photon energy and wavelength relations`, R`\(E = h\nu\), \(c = \lambda\nu\). Higher frequency = shorter wavelength = more energy.`]
        ]
      },
      t3: { chunks: [], cards: [], skip: "Nothing here is worth your time. The rest of Lecture 1 is example pictures (gamma-ray, X-ray, satellite, microscopy, ultrasound...) and course logistics. This tier counts as done." }
    }
  });
})();
