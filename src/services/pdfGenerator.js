import { jsPDF } from "jspdf";

export const generarPDF = (datos) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let y = 20; // Variable para controlar la altura del texto

    // Función auxiliar para verificar si necesitamos una nueva página
    const checkPageBreak = (neededSpace = 20) => {
        if (y + neededSpace > pageHeight - 20) {
            doc.addPage();
            y = 20; // Reiniciamos la altura
        }
    };

    // --- ENCABEZADO ---
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("FORMATO DE DENUNCIA POR CIBERACOSO", pageWidth / 2, y, { align: "center" });
    y += 10;
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Contigo · Documento de apoyo para presentar una denuncia", pageWidth / 2, y, { align: "center" });
    y += 15;
    
    // Línea divisoria
    doc.setLineWidth(0.5);
    doc.line(20, y, pageWidth - 20, y);
    y += 10;

    doc.text(`Folio: ______________ (lo asigna la autoridad)`, 20, y);
    y += 6;
    doc.text(`Fecha de elaboración: ${new Date().toLocaleDateString()}`, 20, y);
    y += 15;

    // --- SECCIÓN 1: Datos de quien denuncia ---
    checkPageBreak(40);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("1. DATOS DE QUIEN PRESENTA LA DENUNCIA", 20, y);
    y += 8;
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    
    doc.text(`Nombre completo: ${datos.nombre}`, 20, y); y += 6;
    doc.text(`Edad: ${datos.edad || 'No especificada'}`, 20, y); y += 6;
    doc.text(`Teléfono: ${datos.telefono || 'No registrado'}`, 20, y); y += 6;
    doc.text(`Correo: ${datos.correo || 'No registrado'}`, 20, y); y += 6;
    doc.text(`Estado y Municipio: ${datos.estadoMunicipio || 'No especificado'}`, 20, y); y += 6;
    doc.text(`¿Es menor de edad?: ${datos.esMenor ? 'Sí' : 'No'}`, 20, y); y += 6;
    
    if (datos.esMenor) {
        doc.text(`Nombre del tutor: ${datos.nombreTutor}`, 20, y); y += 6;
        doc.text(`Teléfono del tutor: ${datos.telefonoTutor}`, 20, y); y += 6;
    }
    y += 5;

    // --- SECCIÓN 2: Datos del agresor ---
    checkPageBreak(30);
    doc.setFont("helvetica", "bold");
    doc.text("2. DATOS DE LA PERSONA DENUNCIADA", 20, y); y += 8;
    doc.setFont("helvetica", "normal");
    
    doc.text(`Plataforma: ${datos.plataforma}`, 20, y); y += 6;
    doc.text(`Alias o Usuario: ${datos.alias || 'No especificado'}`, 20, y); y += 6;
    doc.text(`Enlace al perfil: ${datos.enlacePerfil || 'No especificado'}`, 20, y); y += 6;
    doc.text(`Nombre real: ${datos.nombreRealAgresor || 'No especificado'}`, 20, y); y += 6;
    doc.text(`Relación: ${datos.relacion || 'No especificada'}`, 20, y); y += 10;

    // --- SECCIÓN 3: Hechos ---
    checkPageBreak(40);
    doc.setFont("helvetica", "bold");
    doc.text("3. HECHOS", 20, y); y += 8;
    doc.setFont("helvetica", "normal");
    
    doc.text(`Fecha de inicio: ${datos.fechaInicio}`, 20, y); y += 6;
    doc.text(`Frecuencia: ${datos.frecuencia || 'No especificada'}`, 20, y); y += 6;
    
    const conductas = Array.isArray(datos.tipoConducta) ? datos.tipoConducta.join(', ') : datos.tipoConducta;
    const textConductas = doc.splitTextToSize(`Tipo de conducta: ${conductas || 'No especificado'}`, pageWidth - 40);
    doc.text(textConductas, 20, y); 
    y += (textConductas.length * 6) + 4;

    doc.text("Descripción de los hechos:", 20, y); y += 6;
    const splitDesc = doc.splitTextToSize(datos.descripcion || '', pageWidth - 40);
    doc.text(splitDesc, 20, y);
    y += (splitDesc.length * 6) + 10;

    // --- SECCIÓN 4: Evidencias (Imágenes) ---
    if (datos.evidencias && datos.evidencias.length > 0) {
        checkPageBreak(40);
        doc.setFont("helvetica", "bold");
        doc.text("4. EVIDENCIAS ADJUNTAS", 20, y); y += 8;
        doc.setFont("helvetica", "normal");

        // Iteramos sobre las imágenes en Base64
        datos.evidencias.forEach((imagenBase64, index) => {
            checkPageBreak(60); // Si no hay espacio para la foto, salta de página

            // Obtenemos las dimensiones de la imagen para no deformarla
            const imgProps = doc.getImageProperties(imagenBase64);
            const imgWidth = 100; // Ancho fijo de 100mm
            const imgHeight = (imgProps.height * imgWidth) / imgProps.width;

            // Si la imagen es muy alta, ajustamos su tamaño
            const finalHeight = imgHeight > 120 ? 120 : imgHeight;
            const finalWidth = imgHeight > 120 ? (imgProps.width * 120) / imgProps.height : imgWidth;

            // Centramos la imagen
            const xPos = (pageWidth - finalWidth) / 2;
            
            doc.text(`Evidencia ${index + 1}:`, 20, y); y += 4;
            doc.addImage(imagenBase64, 'JPEG', xPos, y, finalWidth, finalHeight);
            y += finalHeight + 10; // Espacio después de la imagen
        });
    }

    // --- SECCIÓN 5: Otros Datos ---
    if (datos.personaConoceHechos || datos.reportePrevio) {
        checkPageBreak(30);
        doc.setFont("helvetica", "bold");
        doc.text("5. OTROS DATOS", 20, y); y += 8;
        doc.setFont("helvetica", "normal");
        
        if (datos.personaConoceHechos) {
            doc.text(`Persona que conoce los hechos: ${datos.personaConoceHechos}`, 20, y); y += 6;
        }
        if (datos.reportePrevio) {
            doc.text(`Reporte previo: ${datos.reportePrevio}`, 20, y); y += 6;
        }
        y += 5;
    }

    // --- DECLARACIÓN Y FIRMA ---
    checkPageBreak(50);
    doc.setFont("helvetica", "bold");
    doc.text("6. DECLARACIÓN Y FIRMA", 20, y); y += 8;
    doc.setFont("helvetica", "normal");
    
    const declaracion = "Declaro bajo protesta de decir verdad que la información presentada es verdadera según mi leal saber y entender.";
    const splitDeclaracion = doc.splitTextToSize(declaracion, pageWidth - 40);
    doc.text(splitDeclaracion, 20, y);
    y += (splitDeclaracion.length * 6) + 20;
    
    // Espacio para la firma
    doc.line(20, y, 80, y); // Línea para firmar
    y += 5;
    doc.text("Nombre y firma de quien presenta la denuncia", 20, y);

    // --- GUARDAR ---
    const nombreArchivo = datos.nombre ? datos.nombre.replace(/\s+/g, '_') : 'Anonimo';
    doc.save(`Contigo_Denuncia_${nombreArchivo}.pdf`);
};